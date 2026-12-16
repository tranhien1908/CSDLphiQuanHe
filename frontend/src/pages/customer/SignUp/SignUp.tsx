import {
  Form,
  Input,
  Button,
  Checkbox,
  ConfigProvider,
  Alert,
  message,
} from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import styles from "./SignUp.module.scss";
import { useMutation } from "@tanstack/react-query";
import { userService } from "../../../core/services/user.service";
import { useState } from "react";
import { useStoreContext } from "../../../context/MyContext";
import { useNavigate } from "react-router-dom";
import { colorGreen } from "../../../core/config/constant";
import { MdOutlineEmail } from "react-icons/md";

const SignUp = () => {
  const [error, setError] = useState<any>();
  const { setUser, setInitApp } = useStoreContext();
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: userService.signupUser,
    onSuccess: (res) => {
      setUser(res.user);
      message.success(res.message);
      navigate("/login");
      setInitApp(true);
    },
    onError: (err: any) => {
      const error = err.response.data.error;
      setError(error);
    },
  });

  const onFinish = (values: any) => {
    const { repassword, ...rest } = values;
    mutate({ ...rest });
  };

  const onFinishFailed = (errorInfo: any) => {
    // console.log("Failed:", errorInfo);
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: colorGreen, // Màu primary của ứng dụng
        },
      }}
    >
      <div className={styles.layout}>
        <div className={styles.container}>
          <p style={{ color: colorGreen, fontWeight: "bold" }}> ĐĂNG KÝ</p>
          <Form
            name="login"
            initialValues={{ remember: true }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            layout="vertical"
          >
            <Form.Item
              name="name"
              label="Tên"
              rules={[{ required: true, message: "Tên không được để trống." }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="Nhập tên"
              />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Email không được để trống." },
                {
                  type: "email",
                  message: "Vui lòng nhập đúng định dạng email.",
                },
              ]}
            >
              <Input
                size="large"
                prefix={<MdOutlineEmail />}
                placeholder="Nhập email của bạn"
              />
            </Form.Item>
            <Form.Item
              name="password"
              label="Mật khẩu"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Nhập mật khẩu"
                size="large"
              />
            </Form.Item>
            <Form.Item
              name="repassword"
              label="Nhập lại mật khẩu"
              rules={[
                { required: true, message: "Vui lòng nhập lại mật khẩu" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error("Mật khẩu nhập lại không trùng khớp")
                    );
                  },
                }),
              ]}
              dependencies={["password"]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Nhập lại mật khẩu"
                size="large"
              />
            </Form.Item>

            {error && (
              <Form.Item>
                <Alert
                  closeIcon
                  onClose={() => setError(null)}
                  message={error}
                  type="error"
                  showIcon
                />
              </Form.Item>
            )}

            <Form.Item>
              <Button
                loading={isPending}
                type="primary"
                htmlType="submit"
                block
              >
                Log in
              </Button>
            </Form.Item>
          </Form>
          <p>
            Đã có tài khoản? Nhấn <a href="/login">Đăng nhập</a>
          </p>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default SignUp;
