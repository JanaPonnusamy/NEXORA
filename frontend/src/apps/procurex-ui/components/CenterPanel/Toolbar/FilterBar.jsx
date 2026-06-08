import "./FilterBar.css";

const filters = [
  "Pending",
  "Assigned",
  "Partial",
  "Skipped"
];

export default function FilterBar(){

  return (

    <div className="filter-bar">

      {filters.map((item,index)=>(

        <button
          key={item}
          className={`
            fb-chip
            ${index === 0 ? "active" : ""}
          `}
        >
          {item}
        </button>

      ))}

    </div>
  );
}