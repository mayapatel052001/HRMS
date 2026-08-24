import axiosInstance from "../utils/axiosInstance";

// CREATE CV / CANDIDATE (multipart — includes the resume file)
export const createCvApi = async (formData) => {
  try {
    const response = await axiosInstance.post("/cv", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (err) {
    throw (
      err.response?.data || {
        success: false,
        message: err.message,
      }
    );
  }
};

// GET ALL CVs — supports IT field filter + search + pagination
export const getAllCvsApi = async ({
  page = 1,
  limit = 10,
  itField = "All",
  search = "",
} = {}) => {
  try {
    const response = await axiosInstance.get("/cv", {
      params: { page, limit, itField, search },
    });

    return response.data;
  } catch (err) {
    throw (
      err.response?.data || {
        success: false,
        message: err.message,
      }
    );
  }
};

// GET SINGLE CV
export const getCvByIdApi = async (id) => {
  try {
    const response = await axiosInstance.get(`/cv/${id}`);
    return response.data;
  } catch (err) {
    throw (
      err.response?.data || {
        success: false,
        message: err.message,
      }
    );
  }
};

// UPDATE CV (multipart — file replacement is optional)
export const updateCvApi = async (id, formData) => {
  try {
    const response = await axiosInstance.put(`/cv/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (err) {
    throw (
      err.response?.data || {
        success: false,
        message: err.message,
      }
    );
  }
};

// DELETE CV
export const deleteCvApi = async (id) => {
  try {
    const response = await axiosInstance.delete(`/cv/${id}`);
    return response.data;
  } catch (err) {
    throw (
      err.response?.data || {
        success: false,
        message: err.message,
      }
    );
  }
};
