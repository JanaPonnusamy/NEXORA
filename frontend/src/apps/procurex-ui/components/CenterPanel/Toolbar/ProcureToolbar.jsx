import "./ProcureToolbar.css";

export default function ProcureToolbar(){

  return (

    <div className="procure-toolbar">

      {/* SEARCH */}

      <div className="pt-search-wrap">

        <input
          className="pt-search"
          placeholder="
            Search product | Example : TEL*40
          "
        />

      </div>

      {/* ACTION */}

      <div className="pt-action-wrap">

        <button className="pt-add-btn">

          Add Manual

        </button>

      </div>

    </div>
  );
}
