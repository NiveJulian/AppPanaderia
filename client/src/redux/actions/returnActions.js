import instance from "../../api/axiosConfig";

// Action types
export const CREATE_RETURN_REQUEST = "CREATE_RETURN_REQUEST";
export const CREATE_RETURN_SUCCESS = "CREATE_RETURN_SUCCESS";
export const CREATE_RETURN_FAILURE = "CREATE_RETURN_FAILURE";

export const GET_RETURNS_REQUEST = "GET_RETURNS_REQUEST";
export const GET_RETURNS_SUCCESS = "GET_RETURNS_SUCCESS";
export const GET_RETURNS_FAILURE = "GET_RETURNS_FAILURE";

export const GET_WEEKLY_SALES_WITH_RETURNS_REQUEST = "GET_WEEKLY_SALES_WITH_RETURNS_REQUEST";
export const GET_WEEKLY_SALES_WITH_RETURNS_SUCCESS = "GET_WEEKLY_SALES_WITH_RETURNS_SUCCESS";
export const GET_WEEKLY_SALES_WITH_RETURNS_FAILURE = "GET_WEEKLY_SALES_WITH_RETURNS_FAILURE";

// Action creators
export const createReturn = (returnData) => async (dispatch) => {
  try {
    dispatch({ type: CREATE_RETURN_REQUEST });
    
    const response = await instance.post("/api/returns", returnData);
    
    dispatch({
      type: CREATE_RETURN_SUCCESS,
      payload: response.data,
    });
    
    return response.data;
  } catch (error) {
    dispatch({
      type: CREATE_RETURN_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
    throw error;
  }
};

export const getReturns = () => async (dispatch) => {
  try {
    dispatch({ type: GET_RETURNS_REQUEST });
    
    const response = await instance.get("/api/returns");
    
    dispatch({
      type: GET_RETURNS_SUCCESS,
      payload: response.data,
    });
    
    return response.data;
  } catch (error) {
    dispatch({
      type: GET_RETURNS_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
    throw error;
  }
};

export const getReturnsByClient = (clientId) => async (dispatch) => {
  try {
    dispatch({ type: GET_RETURNS_REQUEST });
    
    const response = await instance.get(`/api/returns/client/${clientId}`);
    
    dispatch({
      type: GET_RETURNS_SUCCESS,
      payload: response.data,
    });
    
    return response.data;
  } catch (error) {
    dispatch({
      type: GET_RETURNS_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
    throw error;
  }
};

export const getWeeklySalesWithReturns = (clientId) => async (dispatch) => {
  try {
    dispatch({ type: GET_WEEKLY_SALES_WITH_RETURNS_REQUEST });
    
    const response = await instance.get(`/api/returns/weekly/client/${clientId}`);
    
    dispatch({
      type: GET_WEEKLY_SALES_WITH_RETURNS_SUCCESS,
      payload: response.data,
    });
    
    return response.data;
  } catch (error) {
    dispatch({
      type: GET_WEEKLY_SALES_WITH_RETURNS_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
    throw error;
  }
};

export const getMonthlySalesWithReturns = (clientId, year, month) => async (dispatch) => {
  try {
    dispatch({ type: GET_WEEKLY_SALES_WITH_RETURNS_REQUEST });
    
    const response = await instance.get(`/api/returns/monthly/client/${clientId}/${year}/${month}`);
    
    dispatch({
      type: GET_WEEKLY_SALES_WITH_RETURNS_SUCCESS,
      payload: response.data,
    });
    
    return response.data;
  } catch (error) {
    dispatch({
      type: GET_WEEKLY_SALES_WITH_RETURNS_FAILURE,
      payload: error.response?.data?.message || error.message,
    });
    throw error;
  }
};