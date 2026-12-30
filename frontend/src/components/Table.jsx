export default ({ head, rows, empty }) => rows.length ? (
  <div className="scroll"><table>
    <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map(([key, ...cells]) => <tr key={key}>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
  </table></div>
) : <p>{empty}</p>;
