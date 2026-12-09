export default function CategoryFilter({ categories, categoryId, onChange }) {
  return (
    <div className="form-group" style={{ display: "inline-block", minWidth: "200px" }}>
      <label>Filter by Category</label>
      <select
        value={categoryId || ""}
        onChange={(e) => onChange(e.target.value ? parseInt(e.target.value, 10) : null)}
        className="select-input"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}
