import React, { useState } from "react";

import {
  FaChevronDown,
  FaTimes,
} from "react-icons/fa";

import {
  IoSearch,
} from "react-icons/io5";

import {
  VscAccount,
} from "react-icons/vsc";

import {
  CgShoppingCart,
} from "react-icons/cg";

import {
  MdOutlineTrackChanges,
} from "react-icons/md";

import {
  RiPriceTag3Line,
} from "react-icons/ri";

import logo from "../assets/image2.png";

export default function Header() {

  const [toggle, setToggle] =
    useState(false);

  const menuItems = [

    {
      name: "Track Product",
      icon: <MdOutlineTrackChanges />,
    },

    {
      name: "Price Drops",
      icon: <RiPriceTag3Line />,
      top: "Hot",
    },

    {
      name: "Search",
      icon: <IoSearch />,
    },

    {
      name: "Wishlist",
      icon: <CgShoppingCart />,
    },

    {
      name: "Profile",
      icon: <VscAccount />,
    },
  ];

  return (

    <>

      {/* OVERLAY */}
      <div

        onClick={() => setToggle(false)}

        className={`fixed w-full h-full bg-black/50 z-40 transition-all duration-500 ${
          toggle
            ? "opacity-100 visible"
            : "opacity-0 invisible"
        }`}
      >

        {/* SIDEBAR */}
        <div

          onClick={(e) =>
            e.stopPropagation()
          }

          className={`bg-white w-[320px] h-full absolute top-0 transition-all duration-500 p-5 ${
            toggle
              ? "left-0"
              : "-left-[100%]"
          }`}
        >

          {/* TOP */}
          <div className="flex items-center justify-between border-b pb-4">

            <img
              src={logo}
              alt="logo"
              className="w-[90px]"
            />

            <FaTimes
              className="text-2xl cursor-pointer text-gray-600"
              onClick={() =>
                setToggle(false)
              }
            />

          </div>

          {/* MENU */}
          <div className="mt-8 flex flex-col gap-6">

            {
              menuItems.map((item, index) => (

                <div

                  key={index}

                  className="flex items-center gap-4 text-[18px] font-medium hover:text-green-700 cursor-pointer transition-all"
                >

                  <span className="text-2xl">
                    {item.icon}
                  </span>

                  <span>
                    {item.name}
                  </span>

                  <sup className="text-green-600 font-bold">
                    {item.top}
                  </sup>

                </div>
              ))
            }

          </div>

        </div>

      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white shadow-md">

        <div className="max-w-[1200px] mx-auto flex items-center gap-8 px-4 py-3">

          {/* LOGO */}
          <div className="w-[90px]">

            <img
              src={logo}
              alt="logo"
              className="w-full"
            />

          </div>

          {/* LOCATION / MENU BUTTON */}
          <div

            onClick={() => setToggle(true)}

            className="flex items-center gap-2 cursor-pointer hover:text-green-700 transition-all"
          >

            <span className="font-bold border-b-2 border-black">
              Dashboard
            </span>

            <FaChevronDown className="text-green-700" />

          </div>

          {/* NAVBAR */}
          <nav className="hidden md:flex gap-8 ml-auto">

            {
              menuItems.map((item, index) => (

                <div

                  key={index}

                  className="flex items-center gap-2 font-medium hover:text-green-700 cursor-pointer transition-all"
                >

                  <span className="text-xl">
                    {item.icon}
                  </span>

                  <span>
                    {item.name}
                  </span>

                  <sup className="text-green-600 font-bold">
                    {item.top}
                  </sup>

                </div>
              ))
            }

          </nav>

        </div>

      </header>

    </>
  );
}