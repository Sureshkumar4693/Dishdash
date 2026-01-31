import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersAPI } from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersAPI.list().then(({ data }) => {
      if (data.success) setOrders(data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>My Orders</h2>
      {orders.length === 0 ? (
        <p>No orders yet. <Link to="/restaurants">Order now</Link></p>
      ) : (
        <ul>
          {orders.map((o) => (
            <li key={o._id}>
              <Link to={`/orders/${o._id}`}>{o.orderNumber}</Link> - {o.status} - ₹{o.total}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
