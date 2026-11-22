
import React from "react";

function Loader({ message = "Loading, please wait..." }) {
  return (
    <div className="novamart-loader">
      <div className="loader-spinner"></div>
      <p>{message}</p>
    </div>
  );
}

export default Loader;
