import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Table,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { Space, Popconfirm } from "antd";

function StudenMangerment() {
  const [data, setData] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [detailStudent, setDetailStudent] = useState(null);
  const [isOpenFormDetail, setIsOpenFormDetail] = useState(false);
  const [isEditId, setIsEditId] = useState(null);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [form] = Form.useForm();

  const getStudent = async (currentPage = 1) => {
    try {
      const res = await api.get("/students");

      const studenList = res.data;
      const totalItems = res.data.total;
      console.log(studenList);
      const dataSource = studenList.map((student) => ({
        ...student,
        key: student.id,
      }));

      setData(dataSource);
      setTotal(totalItems);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getStudent(page);
  }, [page]);

  const showModal = (record = null) => {
    if (record) {
      setIsEditId(record.identityCode);
      form.setFieldsValue(record);
    } else {
      setIsEditId(null);
      form.resetFields();
    }
    setOpenForm(true);
  };

  const handleStd = async (values) => {
    try {
      if (isEditId) {
        await api.put(`/students/${isEditId}`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/students", values);
        message.success("Thêm mới sinh viên thành công");
      }
      setOpenForm(false);
      getStudent(page);
    } catch (error) {
      console.log(error.response?.data || error.message);
      message.error("Có lỗi xảy ra vui lòng thử lại!");
    }
  };

  const deleteStd = async (id) => {
    await api.delete(`/students/${id}`);
    message.success("Xóa thành công!");
    getStudent(page);
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => (page - 1) * 3 + index + 1,
    },
    {
      title: "Họ tên",
      dataIndex: "fullName",
      fixed: "start",
    },
    {
      title: "Email",
      dataIndex: "email",
    },
    {
      title: "Lớp hành chính",
      dataIndex: "department",
      key: "1",
      fixed: "start",
    },
    { title: "Mã sinh viên", dataIndex: "identityCode", key: "2" },
    { title: "Số điện thoại", dataIndex: "phoneNumber", key: "3" },
    {
      title: "Thao tác",
      key: "action",
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => {
              setDetailStudent(record);
              setIsOpenFormDetail(true);
            }}
          />

          <Button
            type="text"
            icon={<EditOutlined style={{ color: "#52c41a" }} />}
            onClick={() => showModal(record)}
          />

          <Popconfirm
            title="Xóa sinh viên"
            description="Bạn có chắc chắn muốn xóa sinh viên này không?"
            okText="Đồng ý"
            cancelText="Hủy"
            onConfirm={() => deleteStd(record.identityCode)}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Card>
        <div style={{ marginBottom: 16, textAlign: "left" }}>
          <h3 style={{ marginBottom: 8, marginLeft: 0 }}>Quản lí sinh viên</h3>

          <Button
            type="primary"
            onClick={() => showModal()}
            style={{ marginLeft: 0 }}
          >
            Thêm mới
          </Button>
        </div>

        <Table
          bordered
          columns={columns}
          dataSource={data}
          rowKey="identityCode"
          scroll={{ x: "max-content" }}
          pagination={{
            current: page,
            pageSize: 3,
            total: total,
            onChange: (page) => {
              setPage(page);
            },
          }}
        />
      </Card>

      {/* Modal Detail */}
      <Modal
        open={isOpenFormDetail}
        onCancel={() => setIsOpenFormDetail(false)}
        footer={
          <Button onClick={() => setIsOpenFormDetail(false)}>Đóng</Button>
        }
      >
        <Descriptions title="Detail student" bordered column={1}>
          <Descriptions.Item label="Họ tên">
            {detailStudent?.fullName}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {detailStudent?.email}
          </Descriptions.Item>
          <Descriptions.Item label="Mã sinh viên">
            {detailStudent?.identityCode}
          </Descriptions.Item>
          <Descriptions.Item label="Số điện thoại">
            {detailStudent?.phoneNumber}
          </Descriptions.Item>
          <Descriptions.Item label="Đơn vị">
            {detailStudent?.department}
          </Descriptions.Item>
        </Descriptions>
      </Modal>

      {/* Modal Form */}
      <Modal
        title={isEditId ? "Cập nhật" : "Thêm mới"}
        open={openForm}
        onCancel={() => setOpenForm(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleStd}>
          <Form.Item
            label="Họ tên"
            name="fullName"
            rules={[{ required: true, message: "Nhập họ tên" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: "Nhập email" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Mã sinh viên" name="identityCode">
            <Input />
          </Form.Item>

          <Form.Item label="Số điện thoại" name="phoneNumber">
            <Input />
          </Form.Item>

          <Form.Item label="Đơn vị lớp" name="department">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default StudenMangerment;
