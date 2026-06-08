import time
import uuid

def start_trace(request):
    trace_id = str(uuid.uuid4())[:8]
    request.state.trace_id = trace_id
    request.state.start_time = time.time()
    print(f"[TRACE {trace_id}] → START {request.method} {request.url.path}")
    return trace_id

def end_trace(request, status_code=200):
    trace_id = getattr(request.state, "trace_id", "UNKNOWN")
    duration = (time.time() - request.state.start_time) * 1000
    print(f"[TRACE {trace_id}] ← END {status_code} ({duration:.2f}ms)")