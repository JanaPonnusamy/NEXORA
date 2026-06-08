
CREATE OR ALTER PROCEDURE nx_sp_GetCyclesByStore
(
    @StoreName NVARCHAR(100)
)
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        cycle_id,
        cycle_no,
        store_name,
        cycle_status,
        created_date
    FROM Order_cycles
    WHERE store_name = @StoreName
    ORDER BY cycle_id DESC

END
GO

CREATE OR ALTER PROCEDURE nx_sp_GetRefreshesByCycleLatest
(
    @CycleID BIGINT
)
AS
BEGIN

    SET NOCOUNT ON;

    SELECT
        refresh_id,
        cycle_id,
        refresh_no,
        refresh_status,
        created_date
    FROM Order_refresh
    WHERE cycle_id = @CycleID
    ORDER BY refresh_id DESC

END
GO

CREATE OR ALTER PROCEDURE nx_sp_OpenProcureWorkspace
(
    @RefreshID BIGINT,
    @UserID BIGINT,
    @RoleName NVARCHAR(100)
)
AS
BEGIN

    SET NOCOUNT ON;

    SELECT TOP 1
        r.refresh_id,
        r.refresh_status,
        c.cycle_id,
        c.store_name,
        @UserID AS user_id,
        @RoleName AS role_name
    FROM Order_refresh r
    INNER JOIN Order_cycles c
        ON r.cycle_id = c.cycle_id
    WHERE r.refresh_id = @RefreshID

END
GO
