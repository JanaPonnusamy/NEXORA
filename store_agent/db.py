
import pyodbc

def connect_db(cfg):
    conn_str = f"""
    DRIVER={{SQL Server}};
    SERVER={cfg['server']};
    DATABASE={cfg['database']};
    UID={cfg['user']};
    PWD={cfg['password']};
    """
    return pyodbc.connect(conn_str)
