"use client";

interface Props {
  templateHeaders: string[];
  sourceHeaders: string[];
  mapping: Record<string, string | null>;
  onChange: (m: Record<string, string | null>) => void;
}

export default function MappingTable({ templateHeaders, sourceHeaders, mapping, onChange }: Props) {
  function setMap(templateCol: string, sourceCol: string | null) {
    onChange({ ...mapping, [templateCol]: sourceCol });
  }

  return (
    <div className="card">
      <div className="label">Field Mapping</div>
      <table className="table">
        <thead>
          <tr>
            <th>Template Column</th>
            <th>Source Column</th>
          </tr>
        </thead>
        <tbody>
          {templateHeaders.map((th) => (
            <tr key={th}>
              <td>{th}</td>
              <td>
                <select className="input" value={mapping[th] ?? ""} onChange={(e) => setMap(th, e.target.value || null)}>
                  <option value="">-- Not mapped --</option>
                  {sourceHeaders.map((sh) => (
                    <option key={sh} value={sh}>{sh}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
