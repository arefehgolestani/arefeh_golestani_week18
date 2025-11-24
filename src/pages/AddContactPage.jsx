import { Link, useNavigate, useLocation } from "react-router-dom";
import { v4 } from "uuid";
import { ImAddressBook } from "react-icons/im";
import { useEffect, useContext } from "react";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import ContactsContext from "../context/ContactsContext";
import styles from "./AddContactPage.Module.css";
import inputs from "../constants/inputs.js";
import Modal from "../components/Modal";
import Alert from "../components/Alert";

function AddContactPage() {
  const { contact, contacts, dispatch, alert, modal } =
    useContext(ContactsContext);

  const validationSchema = Yup.object({
    name: Yup.string().required("وارد کردن نام و نام خانوادگی الزامی است"),

    email: Yup.string()
      .email("ایمیل معتبر نیست")
      .required("وارد کردن ایمیل الزامی است"),

    job: Yup.string().required("وارد کردن شغل الزامی است"),

    phone: Yup.string()
      .matches(/^09\d{9}$/, "شماره تماس باید ۱۱ رقمی و با 09 شروع شود")
      .required("شماره تماس الزامی است"),
  });

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      job: "",
      email: "",
      phone: "",
    },
  });

  useEffect(() => {
    reset(contact);
  }, [contact]);

  const navigate = useNavigate();
  const location = useLocation();
  const contactToEdit = location.state;

  useEffect(() => {
    if (contactToEdit) {
      dispatch({ type: "SET_CONTACT", payload: contactToEdit });
    } else {
      dispatch({
        type: "SET_CONTACT",
        payload: {
          id: "",
          name: "",
          email: "",
          job: "",
          phone: "",
        },
      });
    }
  }, [contactToEdit]);

  const onSubmit = (data) => {
    if (data.id) {
      dispatch({ type: "UPDATE_CONTACT", payload: data });
      dispatch({
        type: "SET_ALERT",
        payload: { type: "success", message: "مخاطب با موفقیت ویرایش شد!" },
      });
    } else {
      dispatch({ type: "ADD_CONTACT", payload: { ...data, id: v4() } });
      dispatch({
        type: "SET_ALERT",
        payload: { type: "success", message: "مخاطب با موفقیت اضافه شد!" },
      });
    }

    dispatch({ type: "CLEAR_MODAL" });
    navigate("/");
  };

  const openAddModal = async () => {
    const isValid = await trigger();

    if (!isValid) return;
    dispatch({
      type: "SET_MODAL",
      payload: {
        title: contact.id ? "ویرایش مخاطب" : "افزودن مخاطب جدید",
        message: contact.id
          ? "آیا از ویرایش این مخاطب اطمینان دارید؟"
          : "آیا از افزودن مخاطب جدید اطمینان دارید؟",
        confirmText: contact.id ? "ویرایش" : "افزودن",
        cancelText: "انصراف",
        onConfirm: handleSubmit(onSubmit),
      },
    });
  };

  return (
    <div className={styles.container}>
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => dispatch({ type: "CLEAR_ALERT" })}
        />
      )}

      <div className={styles.header}>
        <h3>{contact.id ? "ویرایش مخاطب" : "افزودن مخاطب"}</h3>
        <button>
          <Link to="/">
            <ImAddressBook color="#8dae95" fontSize="1.1rem" />
          </Link>
        </button>
      </div>

      <div className={styles.inputs_container}>
        {inputs.map((input) => (
          <div key={input.name}>
            <div className={styles.inputs}>
              <label>{input.placeholder}</label>
              <input type={input.type} {...register(input.name)} />
            </div>
            <p className={styles.error}>{errors[input.name]?.message}</p>
          </div>
        ))}

        <button onClick={openAddModal}>
          {contact.id ? "ویرایش مخاطب" : "افزودن مخاطب"}
        </button>

        {contact.id && (
          <button>
            <Link style={{ color: "#fff" }} to="/">
              بازگشت
            </Link>
          </button>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.title}
          message={modal.message}
          confirmText={modal.confirmText}
          cancelText={modal.cancelText}
          onConfirm={modal.onConfirm}
          onCancel={() => dispatch({ type: "CLEAR_MODAL" })}
        />
      )}
    </div>
  );
}

export default AddContactPage;
