import type { ViewMode } from '../../types';

type ViewModeSwitcherProps = {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
};

export function ViewModeSwitcher({ value, onChange }: ViewModeSwitcherProps) {
  return (
    <div className="kanban-toolbar" aria-label="View mode switcher">
      <button type="button" className={value === 'board' ? 'primary-button' : 'secondary-button'} onClick={() => onChange('board')}>
        Board
      </button>
      <button type="button" className={value === 'list' ? 'primary-button' : 'secondary-button'} onClick={() => onChange('list')}>
        List
      </button>
    </div>
  );
}
