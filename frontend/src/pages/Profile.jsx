import React from "react";

function Profile({ user }) {
  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      
      <div className="w-[400px] bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-2xl duration-300">

        {/* Avatar */}
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-indigo-500 flex items-center justify-center text-white text-3xl font-bold shadow-md">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          <h2 className="mt-3 text-xl font-semibold text-gray-800">
            {user?.name}
          </h2>

          <p className="text-gray-500 text-sm">{user?.email}</p>
        </div>

        {/* Divider */}
        <div className="border-t my-4"></div>

        {/* Info */}
        <div className="space-y-3 text-gray-700">

          <div className="flex justify-between">
            <span className="font-medium">Role:</span>
            <span className="text-indigo-600 font-semibold capitalize">
              {user?.role}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="font-medium">Status:</span>
            <span className="text-green-500 font-semibold">
              Active
            </span>
          </div>

        </div>

        {/* Button */}
        <button className="w-full mt-6 bg-indigo-500 hover:bg-indigo-600 text-white py-2 rounded-lg transition duration-300 shadow-md">
          Edit Profile
        </button>

      </div>
    </div>
  );
}

export default Profile;