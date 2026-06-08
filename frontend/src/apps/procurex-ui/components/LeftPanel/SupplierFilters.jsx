import "./SupplierFilters.css";

const filters = [

  "Pending",
  "Assigned",
  "Partial",
  "Skipped",
  "All"
];

export default function SupplierFilters(){

  return (

    <div className="supplier-filters">

      {filters.map((item,index) => (

        <button
          key={item}
          className={`
            sf-chip
            ${index === 0 ? "active" : ""}
          `}
        >

          {item}

        </button>

      ))}

    </div>
  );
}
