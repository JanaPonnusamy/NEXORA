def validate_procurement_module():

    print("=" * 60)
    print("PROCUREMENT MODULE VALIDATION")
    print("=" * 60)

    try:
        from modules.procurements.api.cycle_api import router
        print("OK : cycle_api")

        from modules.procurements.api.refresh_api import router
        print("OK : refresh_api")

        from modules.procurements.api.assignment_api import router
        print("OK : assignment_api")

        from modules.procurements.api.export_api import router
        print("OK : export_api")

        from modules.procurements.api.auth_api import router
        print("OK : auth_api")

        print("=" * 60)
        print("PROCUREMENT MODULE READY")
        print("=" * 60)

    except Exception as e:

        print("=" * 60)
        print("PROCUREMENT MODULE FAILED")
        print(str(e))
        print("=" * 60)
