const Brand = ({ large = false }: { large?: boolean }) => (
  <div className={large ? "brand brand-large" : "brand"}>
    <div className="brand-mark" aria-hidden="true">
      U
    </div>
    <div className="brand-name">UserDeck</div>
  </div>
);

export default Brand;
