// import React, { useState } from "react";
// import Navbar from "../components/Navbar";
// import "../styles/Settings.css";

// function Settings() {
//   const [otpSent, setOtpSent] = useState(false);

//   const handleSendOtp = () => {
//     setOtpSent(true);
//     alert("OTP has been sent to your email!");
//   };

//   const handleVerifyOtp = () => {
//     alert("Email verified successfully!");
//   };

//   const handleChangePassword = () => {
//     alert("Password changed!");
//   };

//   const handleChangeName = () => {
//     alert("Name updated!");
//   };

//   const handleSetLimit = () => {
//     alert("Spend limit set!");
//   };

//   return (
//     <div>
//       <Navbar />
//       <div className="settings-container">
//         <h2 className="settings-title">⚙️ Account Settings</h2>

//         <div className="settings-card">
//           <h3>Email Verification</h3>
//           <div className="settings-row">
//             <button onClick={handleSendOtp} className="btn primary-btn">Send OTP</button>
//             {otpSent && (
//               <>
//                 <input type="text" placeholder="Enter OTP" className="input-box" />
//                 <button onClick={handleVerifyOtp} className="btn success-btn">Verify</button>
//               </>
//             )}
//           </div>
//         </div>

//         <div className="settings-card">
//           <h3>Change Password</h3>
//           <div className="settings-row">
//             <input type="password" placeholder="New Password" className="input-box" />
//             <button onClick={handleChangePassword} className="btn warning-btn">Update</button>
//           </div>
//         </div>

//         <div className="settings-card">
//           <h3>Change Name</h3>
//           <div className="settings-row">
//             <input type="text" placeholder="New Full Name" className="input-box" />
//             <button onClick={handleChangeName} className="btn info-btn">Update</button>
//           </div>
//         </div>

//         <div className="settings-card">
//           <h3>Set Daily Spend Limit</h3>
//           <div className="settings-row">
//             <input type="number" placeholder="Enter Limit Amount" className="input-box" />
//             <button onClick={handleSetLimit} className="btn danger-btn">Save</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Settings;










import React, { useState } from "react";
import Navbar from "../components/Navbar";
import {
  sendOtp,
  verifyOtp,
  changeName,
  changePassword,
  setLimit,
} from "../api/api";
import "../styles/Settings.css";

function Settings() {
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [limit, setLimitValue] = useState("");

  // ✅ Send OTP
  const handleSendOtp = async () => {
    try {
      await sendOtp();
      setOtpSent(true);
      alert("OTP has been sent to your email!");
    } catch (err) {
      alert("Failed to send OTP: " + err.response?.data?.message);
    }
  };

  // ✅ Verify OTP
  const handleVerifyOtp = async () => {
    try {
      await verifyOtp(otp);
      alert("Email verified successfully!");
    } catch (err) {
      alert("Invalid OTP: " + err.response?.data?.message);
    }
  };

  // ✅ Change Password
  const handleChangePassword = async () => {
    try {
      await changePassword(newPassword);
      alert("Password changed!");
      setNewPassword("");
    } catch (err) {
      alert("Failed to change password: " + err.response?.data?.message);
    }
  };

  // ✅ Change Name
  const handleChangeName = async () => {
    try {
      await changeName(newName);
      localStorage.setItem("fullName", newName); // update local storage
      alert("Name updated!");
      setNewName("");
    } catch (err) {
      alert("Failed to change name: " + err.response?.data?.message);
    }
  };

  // ✅ Set Limit
  const handleSetLimit = async () => {
    try {
      await setLimit(limit);
      alert("Spend limit set!");
      setLimitValue("");
    } catch (err) {
      alert("Failed to set limit: " + err.response?.data?.message);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="settings-container">
        <h2 className="settings-title">⚙️ Account Settings</h2>

        {/* Email Verification */}
        <div className="settings-card">
          <h3>Email Verification</h3>
          <div className="settings-row">
            <button onClick={handleSendOtp} className="btn primary-btn">
              Send OTP
            </button>
            {otpSent && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  className="input-box"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button onClick={handleVerifyOtp} className="btn success-btn">
                  Verify
                </button>
              </>
            )}
          </div>
        </div>

        {/* Change Password */}
        <div className="settings-card">
          <h3>Change Password</h3>
          <div className="settings-row">
            <input
              type="password"
              placeholder="New Password"
              className="input-box"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              onClick={handleChangePassword}
              className="btn warning-btn"
            >
              Update
            </button>
          </div>
        </div>

        {/* Change Name */}
        <div className="settings-card">
          <h3>Change Name</h3>
          <div className="settings-row">
            <input
              type="text"
              placeholder="New Full Name"
              className="input-box"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button onClick={handleChangeName} className="btn info-btn">
              Update
            </button>
          </div>
        </div>

        {/* Spend Limit */}
        <div className="settings-card">
          <h3>Set Spend Limit</h3>
          <div className="settings-row">
            <input
              type="number"
              placeholder="Enter Limit Amount"
              className="input-box"
              value={limit}
              onChange={(e) => setLimitValue(e.target.value)}
            />
            <button onClick={handleSetLimit} className="btn danger-btn">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
