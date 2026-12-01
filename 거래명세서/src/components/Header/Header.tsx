import './Header.scss';

interface HeaderProps {
  title: string;
  onInvoiceClick: () => void;
}

function Header({ title, onInvoiceClick }: HeaderProps) {
  return (
    <header className="header">
      <h1 className="header__title">{title}</h1>
      <button type="button" className="header__invoice-button" onClick={onInvoiceClick}>
        명세서 만들기
      </button>
    </header>
  );
}

export default Header;
