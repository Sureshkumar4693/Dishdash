import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { userAPI } from '../services/api';

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    userAPI.getProfile().then(({ data }) => {
      if (data.success) setProfile(data.data);
    });
  }, []);

  return (
    <div>
      <h2>Profile</h2>
      {profile && (
        <p>{profile.firstName} {profile.lastName} - {profile.email}</p>
      )}
      {user && <p>Role: {user.role}</p>}
    </div>
  );
}
