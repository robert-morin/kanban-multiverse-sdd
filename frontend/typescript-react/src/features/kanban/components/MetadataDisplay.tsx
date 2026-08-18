import type { TechnologyMetadata } from '../../types';

type MetadataDisplayProps = {
  metadata: TechnologyMetadata | null;
};

export function MetadataDisplay({ metadata }: MetadataDisplayProps) {
  if (!metadata) {
    return <div className="meta-card">Loading metadata…</div>;
  }

  return (
    <div className="metadata-grid">
      {[
        ['Frontend', metadata.frontendName],
        ['Frontend framework', metadata.frontendFrameworkVersion],
        ['Frontend app version', metadata.frontendApplicationVersion],
        ['Backend', metadata.backendName],
        ['Backend framework', metadata.backendFrameworkVersion],
        ['Backend app version', metadata.backendApplicationVersion],
      ].map(([label, value]) => (
        <div key={label} className="meta-card">
          <div style={{ color: '#5b6475', fontSize: '0.75rem' }}>{label}</div>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
