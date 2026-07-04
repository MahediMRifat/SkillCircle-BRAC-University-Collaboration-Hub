import React from 'react';
import { GoogleLogin } from '@react-oauth/google';

export default function GoogleAuthButton({ onSuccess, onError }) {
  return (
    <GoogleLogin
      onSuccess={(cred) => {
        try {
          const token = cred.credential;
          if (token && typeof onSuccess === 'function') onSuccess(token);
        } catch {
          if (typeof onError === 'function') onError();
        }
      }}
      onError={() => (typeof onError === 'function' ? onError() : void 0)}
      shape="rectangular"
      theme="outline"
      text="continue_with"
      size="large"
      width="300"
    />
  );
}
