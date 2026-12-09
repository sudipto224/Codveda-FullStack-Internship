export default function ProductRow({ product, onEdit, onDelete }) {
  return (
    <tr>
      <td>{product.id}</td>
      <td><strong>{product.name}</strong></td>
      <td>{product.description || "-"}</td>
      <td className="price-cell">${Number(product.price || 0).toFixed(2)}</td>
      <td className={product.stock <= 5 ? "stock-low" : ""}>{product.stock}</td>
      <td className="actions-cell">
        <button className="btn btn-primary btn-sm" onClick={() => onEdit(product)}>Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(product.id)}>Delete</button>
      </td>
    </tr>
  );
}
