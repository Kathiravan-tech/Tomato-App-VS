import React, { useContext,useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const { getTotalCartAmount,token,food_list,cartItems,url } = useContext(StoreContext);
  const [userId, setUserId] = useState(null);

  const [data,setData] = useState({
    firstName: "",
    lastName: "",
    email:"",
    street:"",
    city:"",
    state:"",
    zipcode:"",
    country:"",
    phone:""
  })

  useEffect(() => {
    const storedUserId = localStorage.getItem("userId") || localStorage.getItem("id")
    if(storedUserId){
      setUserId(storedUserId)
    }
    else{
      console.warn("No user Id found in  localStorage")
    }
  }, [])

  const onChangeHandler = (event) =>{
    const name = event.target.name
    const value = event.target.value
    setData(data => ({...data,[name]:value}))
  }

  const placeOrder = async (event) => {
    event.preventDefault();
    if(!token){
      alert("Please Login Before Placing Order")
      return;
    }

    if(!userId){
      alert("UserId is missing. Please Log in again");
      return;
    }

    let orderItems = [];
    food_list.map((item,index) => {
      if(cartItems[item._id] > 0) {
        let itemInfo = item;
        itemInfo["quantity"] = cartItems[item._id];
        orderItems.push(itemInfo);
      }
    })

    if(orderItems.length === 0){
      alert("Your cart is empty! Add items before placing an order ")
    }

    let orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 2,
      userId,
    }
    try {
        let response = await axios.post(`${url}/api/order/place`, orderData, {
            headers: { token },
        });

        if (response.data.success) {
            const { session_url } = response.data;
            window.location.href = session_url; // ✅ Better than replace()
        } else {
            console.error("Backend Error:", response.data.message);
            alert("Payment session could not be created!");
        }
    } catch (err) {
        console.error("Frontend Error:", err);
        alert("Something went wrong. Please try again.");
    }
  }

  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/cart');
    }
    else if (getTotalCartAmount() === 0){
      navigate('/cart');
    }
  },{token})

  return (
    <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required onChange={onChangeHandler} name="firstName" value={data.firstName} type="text" placeholder="First name" />
          <input required onChange={onChangeHandler} name="lastName" value={data.lastName} type="text" placeholder="Last name" />
        </div>
        <input required onChange={onChangeHandler} name="email" value={data.email} type="email" placeholder="Email address" />
        <input required onChange={onChangeHandler} name="street" value={data.street} type="text" placeholder="Street" />
        <div className="multi-fields">
          <input required onChange={onChangeHandler} name="city" value={data.city} type="text" placeholder="City" />
          <input required onChange={onChangeHandler} name="state" value={data.state} type="text" placeholder="State" />
        </div>
        <div className="multi-fields">
          <input required onChange={onChangeHandler} name="zipcode" value={data.zipcode} type="text" placeholder="Zip code" />
          <input required onChange={onChangeHandler} name="country" value={data.country} type="text" placeholder="Country" />
        </div>
        <input required onChange={onChangeHandler} name="phone" value={data.phone} type="text" placeholder="Phone" />
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Total</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>${getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>${getTotalCartAmount() === 0 ? 0 : 2}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>
                ${getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 2}
              </b>
            </div>
          </div>
          <button type="submit"  >PROCEED TO PAYMENT</button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
