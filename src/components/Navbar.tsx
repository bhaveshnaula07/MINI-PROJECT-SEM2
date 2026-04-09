import "./Navbar.css";

type Props = {
  search: string;
  onSearch: (value: string) => void;
};

function Navbar({ search, onSearch }: Props) {
  return (
    <div className="navbar">

      <div className="logo">🛒 ELITE ZONE</div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search for products..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        <button type="button" onClick={() => onSearch(search)}>
          Search
        </button>
      </div>

      <div className="nav-right">
        <span>👤 Account</span>
        <span>🛒 Cart</span>
      </div>

    </div>
  );
}

export default Navbar;