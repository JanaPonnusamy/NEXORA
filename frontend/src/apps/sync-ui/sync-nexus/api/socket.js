
export function connectSocket(onMessage){
  let ws;

  try{
    ws = new WebSocket("ws://127.0.0.1:8000/ws");

    ws.onopen = ()=> console.log("WS connected");

    ws.onmessage = (event)=>{
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    ws.onerror = ()=> console.warn("WS error");

    ws.onclose = ()=> console.warn("WS closed");

  }catch(e){
    console.warn("No WS connection");
    return null;
  }

  return ws;
}
