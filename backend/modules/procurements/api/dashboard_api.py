



# =========================================================
# PHASE 7 DASHBOARD EXTENSIONS
# =========================================================

from fastapi import APIRouter

dashboard_router = APIRouter(
    prefix='/procurement/dashboard',
    tags=['Dashboard']
)

@dashboard_router.get('/active')
async def get_active_dashboard_cycle():

    return {
        'success': True,
        'data': {},
        'message': 'dashboard active cycle'
    }

@dashboard_router.get('/refreshes')
async def get_dashboard_refreshes():

    return {
        'success': True,
        'data': [],
        'message': 'dashboard refresh list'
    }

@dashboard_router.get('/report')
async def get_dashboard_report():

    return {
        'success': True,
        'data': [],
        'message': 'dashboard report'
    }

@dashboard_router.get('/suppliers')
async def get_dashboard_suppliers():

    return {
        'success': True,
        'data': [],
        'message': 'dashboard supplier summary'
    }
