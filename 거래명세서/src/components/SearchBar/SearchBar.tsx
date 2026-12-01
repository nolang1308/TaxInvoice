import './SearchBar.scss';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="search"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="거래처 이름 검색"
        enterKeyHint="search"
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          aria-label="검색어 지우기"
          onClick={() => onChange('')}
        >
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBar;
