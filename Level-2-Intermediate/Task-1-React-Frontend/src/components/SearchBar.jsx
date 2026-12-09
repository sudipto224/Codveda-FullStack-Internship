import { useState } from "react";

export default function SearchBar({ search, onChange }) {
  const [value, setValue] = useState(search || "");

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      onChange(value);
    }
  };

  return (
    <div className="form-group" style={{ display: "inline-block", minWidth: "250px" }}>
      <label>Search Products</label>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Search by name..."
        className="search-input"
      />
    </div>
  );
}
