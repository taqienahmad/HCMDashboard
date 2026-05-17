DROP FUNCTION IF EXISTS sp_generate_hc_monthly_dashboard(

    DATE,
    DATE,
    TEXT,
    TEXT,
    TEXT

);

CREATE OR REPLACE FUNCTION sp_generate_hc_monthly_dashboard(

    p_start_date DATE,
    p_end_date DATE,

    p_opg TEXT DEFAULT NULL,
    p_project TEXT DEFAULT NULL,
    p_channel TEXT DEFAULT NULL,
    p_position TEXT DEFAULT NULL

)

RETURNS TABLE (

    period_month TEXT,

    active_hc BIGINT,
    resign_active BIGINT,
    promotion_out_active BIGINT,
    mutation_active BIGINT,
    demotion_out_active BIGINT,

    starting_hc BIGINT,

    internal_attrition BIGINT,

    attrition_company_contract BIGINT,
    attrition_employee_contract BIGINT,
    attrition_company_dw BIGINT,
    attrition_employee_dw BIGINT,

    new_hire_contract BIGINT,
    new_hire_dw BIGINT,
    new_hire_mutation BIGINT,

    total_attrition BIGINT,

    ending_hc BIGINT,

    attrition_percent NUMERIC

)

LANGUAGE plpgsql

AS $$

BEGIN

RETURN QUERY

WITH

-- =====================================================
-- MONTHS
-- =====================================================

months AS (

    SELECT

        gs::DATE AS month_start,

        (

            gs
            + interval '1 month'
            - interval '1 day'

        )::DATE AS month_end

    FROM generate_series(

        date_trunc('month', p_start_date),

        date_trunc('month', p_end_date),

        interval '1 month'

    ) gs

),

-- =====================================================
-- FILTERED EMPLOYEES
-- =====================================================

filtered_employees AS (

    SELECT *

    FROM employees

    WHERE

        (

            p_opg IS NULL

            OR

            TRIM(UPPER(opg))
            =
            TRIM(UPPER(p_opg))

        )

        AND (

            p_project IS NULL

            OR

            TRIM(UPPER(project))
            =
            TRIM(UPPER(p_project))

        )

        AND (

            p_channel IS NULL

            OR

            TRIM(UPPER(channel))
            =
            TRIM(UPPER(p_channel))

        )

        AND (

            p_position IS NULL

            OR

            position = p_position

        )        

),

-- =====================================================
-- FILTERED MOVEMENTS
-- =====================================================

filtered_movements AS (

    SELECT *

    FROM employee_movements

    WHERE

        (

            p_opg IS NULL

            OR

            TRIM(UPPER(from_opg))
            =
            TRIM(UPPER(p_opg))

        )

        AND (

            p_project IS NULL

            OR

            TRIM(UPPER(from_project))
            =
            TRIM(UPPER(p_project))

        )

        AND (

            p_channel IS NULL

            OR

            TRIM(UPPER(from_channel))
            =
            TRIM(UPPER(p_channel))

        )

        AND (

            p_position IS NULL

            OR

            position = p_position

        )        

)

SELECT

    TO_CHAR(
        month_start,
        'Mon YYYY'
    )::TEXT,

    -- =====================================================
    -- ACTIVE HC
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_employees

        WHERE

            join_date_project < month_start

    ) AS active_hc,

    -- =====================================================
    -- RESIGN ACTIVE
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND join_date_project < month_start

            AND effective_resign_date >= month_start

    ) AS resign_active,

    -- =====================================================
    -- PROMOTION OUT ACTIVE
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'PROMOTION OUT OF PJ'

            AND join_date_project < month_start

            AND start_probation >= month_start

    ) AS promotion_out_active,

    -- =====================================================
    -- MUTATION ACTIVE
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'MUTATION'

            AND join_date_project < month_start

            AND start_probation >= month_start

    ) AS mutation_active,

    -- =====================================================
    -- DEMOTION OUT ACTIVE
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'DEMOTION OUT OF PJ'

            AND join_date_project < month_start

            AND start_probation >= month_start

    ) AS demotion_out_active,

    -- =====================================================
    -- STARTING HC
    -- =====================================================

    (

        (

            SELECT COUNT(*)

            FROM filtered_employees

            WHERE

                join_date_project < month_start

        )

        +

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))
                = 'RESIGN'

                AND join_date_project < month_start

                AND effective_resign_date >= month_start

        )

        +

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))

                IN (

                    'PROMOTION OUT OF PJ',
                    'MUTATION',
                    'DEMOTION OUT OF PJ'

                )

                AND join_date_project < month_start

                AND start_probation >= month_start

        )

    )::BIGINT AS starting_hc,

    -- =====================================================
    -- INTERNAL ATTRITION
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))

            IN (

                'PROMOTION OUT OF PJ',
                'MUTATION',
                'DEMOTION OUT OF PJ'

            )

            AND start_probation

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    ) AS internal_attrition,

    -- =====================================================
    -- ATTRITION COMPANY CONTRACT
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND TRIM(UPPER(attrition_type))
            =
            TRIM(UPPER('Company Matter (Involuntary)'))

            AND (

                skill IS NULL

                OR

                TRIM(UPPER(skill))
                NOT LIKE '%DAILY WORKER%'

            )

            AND effective_resign_date

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    ) AS attrition_company_contract,

    -- =====================================================
    -- ATTRITION EMPLOYEE CONTRACT
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND TRIM(UPPER(attrition_type))
            =
            TRIM(UPPER('Employee Matter (Voluntary)'))

            AND (

                skill IS NULL

                OR

                TRIM(UPPER(skill))
                NOT LIKE '%DAILY WORKER%'

            )

            AND effective_resign_date

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    ) AS attrition_employee_contract,

    -- =====================================================
    -- ATTRITION COMPANY DW
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND TRIM(UPPER(attrition_type))
            =
            TRIM(UPPER('Company Matter (Involuntary)'))

            AND TRIM(UPPER(skill))
            LIKE '%DAILY WORKER%'

            AND effective_resign_date

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    ) AS attrition_company_dw,

    -- =====================================================
    -- ATTRITION EMPLOYEE DW
    -- =====================================================

    (

        SELECT COUNT(*)::BIGINT

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND TRIM(UPPER(attrition_type))
            =
            TRIM(UPPER('Employee Matter (Voluntary)'))

            AND TRIM(UPPER(skill))
            LIKE '%DAILY WORKER%'

            AND effective_resign_date

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    ) AS attrition_employee_dw,

-- =====================================================
-- NEW HIRE CONTRACT
-- =====================================================

(

    -- =========================================
    -- ACTIVE
    -- =========================================

    (

        SELECT COUNT(*)

        FROM filtered_employees

        WHERE

            TRIM(UPPER(hire_status))

            IN (

                'NEW HIRE',
                'OTHER PJ'

            )

            AND join_date_project

                BETWEEN month_start

                AND month_end

            AND (

                skill IS NULL

                OR

                TRIM(UPPER(skill))
                NOT LIKE '%DAILY WORKER%'

            )

    )

    +

    -- =========================================
    -- RESIGN HISTORY
    -- =========================================

    (

        SELECT COUNT(*)

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND

            TRIM(UPPER(hire_status))

            IN (

                'NEW HIRE',
                'OTHER PJ'

            )

            AND join_date_project

                BETWEEN month_start

                AND month_end

            AND (

                skill IS NULL

                OR

                TRIM(UPPER(skill))
                NOT LIKE '%DAILY WORKER%'

            )

    )

)::BIGINT AS new_hire_contract,

-- =====================================================
-- NEW HIRE DAILY WORKER
-- =====================================================

(

    -- ACTIVE

    (

        SELECT COUNT(*)

        FROM filtered_employees

        WHERE

            TRIM(UPPER(hire_status))

            IN (

                'NEW HIRE',
                'OTHER PJ'

            )

            AND join_date_project

                BETWEEN month_start

                AND month_end

            AND TRIM(UPPER(skill))
            LIKE '%DAILY WORKER%'

    )

    +

    -- RESIGN HISTORY

    (

        SELECT COUNT(*)

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND

            TRIM(UPPER(hire_status))

            IN (

                'NEW HIRE',
                'OTHER PJ'

            )

            AND join_date_project

                BETWEEN month_start

                AND month_end

            AND TRIM(UPPER(skill))
            LIKE '%DAILY WORKER%'

    )

)::BIGINT AS new_hire_dw,

-- =====================================================
-- NEW HIRE MUTATION
-- =====================================================

(

    SELECT COUNT(*)

    FROM filtered_movements

    WHERE

        TRIM(UPPER(pcn_type))

        IN (

            'PROMOTION OUT OF PJ',
            'MUTATION'

        )

        AND

        TRIM(UPPER(hire_status))

        IN (

            'NEW HIRE',
            'OTHER PJ'

        )

        AND join_date_project

            BETWEEN month_start

            AND month_end

)::BIGINT AS new_hire_mutation,

    -- =====================================================
    -- TOTAL ATTRITION
    -- =====================================================

    (

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))

                IN (

                    'PROMOTION OUT OF PJ',
                    'MUTATION',
                    'DEMOTION OUT OF PJ'

                )

                AND start_probation

                    BETWEEN month_start

                    AND

                    (

                        month_start
                        + interval '1 month'
                        - interval '1 day'

                    )

        )

        +

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))
                = 'RESIGN'

                AND effective_resign_date

                    BETWEEN month_start

                    AND

                    (

                        month_start
                        + interval '1 month'
                        - interval '1 day'

                    )

        )

    )::BIGINT AS total_attrition,

-- =====================================================
-- ENDING HC
-- VBA LOGIC
-- =====================================================

(

    -- =========================================
    -- STARTING HC
    -- =========================================

    (

        (

            SELECT COUNT(*)

            FROM filtered_employees

            WHERE

                join_date_project < month_start

        )

        +

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))
                = 'RESIGN'

                AND join_date_project < month_start

                AND effective_resign_date >= month_start

        )

        +

        (

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))

                IN (

                    'PROMOTION OUT OF PJ',
                    'MUTATION',
                    'DEMOTION OUT OF PJ'

                )

                AND join_date_project < month_start

                AND start_probation >= month_start

        )

    )

    -- =========================================
    -- MINUS INTERNAL ATTRITION
    -- =========================================

    -

    (

        SELECT COUNT(*)

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))

            IN (

                'PROMOTION OUT OF PJ',
                'MUTATION',
                'DEMOTION OUT OF PJ'

            )

            AND start_probation

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    )

    -- =========================================
    -- MINUS EXTERNAL ATTRITION
    -- =========================================

    -

    (

        SELECT COUNT(*)

        FROM filtered_movements

        WHERE

            TRIM(UPPER(pcn_type))
            = 'RESIGN'

            AND effective_resign_date

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    )

    -- =========================================
    -- PLUS NEW HIRE
    -- =========================================

    +

    (

        SELECT COUNT(*)

        FROM filtered_employees

        WHERE

            join_date_project

                BETWEEN month_start

                AND

                (

                    month_start
                    + interval '1 month'
                    - interval '1 day'

                )

    )

)::BIGINT AS ending_hc,

-- =====================================================
-- ATTRITION %
-- =====================================================

ROUND(

    (

        (

            -- =========================================
            -- EXTERNAL ATTRITION
            -- =========================================

            SELECT COUNT(*)

            FROM filtered_movements

            WHERE

                TRIM(UPPER(pcn_type))
                = 'RESIGN'

                AND effective_resign_date

                    BETWEEN month_start

                    AND month_end

        )::NUMERIC

        /

        NULLIF(

            (

                -- =========================================
                -- STARTING HC
                -- =========================================

                (

                    SELECT COUNT(*)

                    FROM filtered_employees

                    WHERE

                        join_date_project < month_start

                )

                +

                (

                    SELECT COUNT(*)

                    FROM filtered_movements

                    WHERE

                        TRIM(UPPER(pcn_type))
                        = 'RESIGN'

                        AND join_date_project < month_start

                        AND effective_resign_date >= month_start

                )

                +

                (

                    SELECT COUNT(*)

                    FROM filtered_movements

                    WHERE

                        TRIM(UPPER(pcn_type))

                        IN (

                            'PROMOTION OUT OF PJ',
                            'MUTATION',
                            'DEMOTION OUT OF PJ'

                        )

                        AND join_date_project < month_start

                        AND start_probation >= month_start

                )

            ),

            0

        )

    ) * 100,

    2

) AS attrition_percent

FROM months;

END;

$$;