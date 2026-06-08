import "./ValidationOverlay.css";

export default function ValidationOverlay({

  visible,
  message

}){

  if(!visible){
    return null;
  }

  return (

    <div className="validation-overlay">

      <div className="vo-card">

        <div className="vo-title">
          VALIDATION ERROR
        </div>

        <div className="vo-message">
          {message}
        </div>

      </div>

    </div>
  );
}
