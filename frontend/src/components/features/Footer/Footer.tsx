const Footer = () => {
  return (
    <div className="container-fluid bg-dark text-white-50 footer pt-5">
      <div className="container py-5">
        <div
          className="pb-4 mb-4"
          style={{ borderBottom: "1px solid rgba(226, 175, 24, 0.5)" }}
        >
          <div className="row g-4">
            <div className="col-lg-3">
              <a href="#">
                <h1 className="text-primary mb-0">Laptop</h1>
                <p className="text-secondary mb-0">Laptop uy tín, chính hãng</p>
              </a>
            </div>
            <div className="col-lg-6">
              <p className="text-secondary mb-0 pt-3">
                Chọn laptop phù hợp cho học tập, công việc và giải trí.
              </p>
            </div>
            <div className="col-lg-3">
              <div className="d-flex justify-content-end pt-3">
                <a
                  className="btn btn-outline-secondary me-2 btn-md-square rounded-circle"
                  href="#"
                >
                  <i className="fab fa-twitter"></i>
                </a>
                <a
                  className="btn btn-outline-secondary me-2 btn-md-square rounded-circle"
                  href="#"
                >
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a
                  className="btn btn-outline-secondary me-2 btn-md-square rounded-circle"
                  href="#"
                >
                  <i className="fab fa-youtube"></i>
                </a>
                <a
                  className="btn btn-outline-secondary btn-md-square rounded-circle"
                  href="#"
                >
                  <i className="fab fa-linkedin-in"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="row g-5">
          <div className="col-lg-3 col-md-6">
            <div className="footer-item">
              <h4 className="text-light mb-3">Vì sao chọn NEXA?</h4>
              <p className="mb-4">
                Laptop chính hãng, thông tin cấu hình rõ ràng và nhiều lựa chọn
                phù hợp cho học tập, công việc và giải trí.
              </p>
              <a
                href="#"
                className="btn border-secondary py-2 px-4 rounded-pill text-primary"
              >
                Tìm hiểu thêm
              </a>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="d-flex flex-column text-start footer-item">
              <h4 className="text-light mb-3">Khám phá</h4>
              <a className="btn-link" href="/">
                Trang chủ
              </a>
              <a className="btn-link" href="/shop">
                Cửa hàng
              </a>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="d-flex flex-column text-start footer-item">
              <h4 className="text-light mb-3">Tài khoản và đơn hàng</h4>
              <a className="btn-link" href="/login">
                Đăng nhập
              </a>
              <a className="btn-link" href="/cart">
                Giỏ hàng
              </a>
              <a className="btn-link" href="/cart">
                Đơn hàng đã mua
              </a>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="footer-item">
              <h4 className="text-light mb-3">Liên hệ</h4>
              <p>Thông tin liên hệ đang được cập nhật.</p>
              <p>Phương thức thanh toán</p>
              <img
                src="img/payment.png"
                className="img-fluid"
                alt="Các phương thức thanh toán"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Footer;
