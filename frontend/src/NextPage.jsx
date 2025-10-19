import React from "react";
import image1 from "./img/image-1.png";
import image2 from "./img/image-2.png";
import image3 from "./img/image-3.png";
import image4 from "./img/image-4.png";
import image5 from "./img/image-5.png";
import image6 from "./img/image-6.png";
import image7 from "./img/image-7.png";
import image8 from "./img/image-8.png";
import image10 from "./img/image-10.png";
import image11 from "./img/image-11.png";
import vector from "./img/Vector.png";

const decorativeImages = [
  {
    src: image2,
    alt: "Decorative blue swirl",
    className: "absolute top-0 left-0 w-[177px] h-52",
  },
  {
    src: image11,
    alt: "Decorative pink shape",
    className: "absolute top-0 left-[285px] w-[108px] h-[73px]",
  },
  {
    src: image1,
    alt: "Decorative orange flower",
    className: "absolute top-[91px] left-[161px] w-[121px] h-32",
  },
  {
    src: image4,
    alt: "Decorative green wave",
    className: "absolute top-[271px] left-0 w-[161px] h-[103px]",
  },
  {
    src: image3,
    alt: "Decorative yellow star",
    className: "absolute top-[271px] left-[237px] w-[156px] h-[198px]",
  },
  {
    src: image6,
    alt: "Decorative pink blob",
    className: "absolute top-[465px] left-0 w-[143px] h-[196px]",
  },
  {
    src: image8,
    alt: "Decorative orange shape",
    className: "absolute top-[507px] left-[322px] w-[71px] h-[134px]",
  },
  {
    src: image7,
    alt: "Decorative red flower",
    className: "absolute top-[574px] left-[147px] w-[118px] h-[140px]",
  },
  {
    src: image5,
    alt: "Decorative yellow swirl",
    className: "absolute top-[714px] left-5 w-[83px] h-[138px]",
  },
  {
    src: image10,
    alt: "Decorative teal shape",
    className: "absolute top-[722px] left-[213px] w-[180px] h-[130px]",
  },
];

export const NextPage = ({ onNavigate }) => {
  const handleClick = () => {
    onNavigate('authFinal');
  };

  return (
    <main 
      className="bg-[#f3ebe9] w-full h-screen overflow-hidden relative cursor-pointer" 
      onClick={handleClick}
    >
      {decorativeImages.map((image, index) => (
        <img
          key={index}
          className={`${image.className} animate-bounce-in`}
          alt={image.alt}
          src={image.src}
        />
      ))}

      <header className="absolute top-[323px] left-[41px] w-[321px] h-[59px]">
        <img className="w-full h-full" alt="Wishful logo" src={vector} />
      </header>

      <h1 className="absolute top-[412px] left-[30px] w-[333px] h-14 flex items-center justify-center [font-family:'League_Spartan-Regular',Helvetica] font-normal text-[#474747] text-[31.1px] text-center tracking-[0] leading-[normal]">
        Turn chores to rewards!
      </h1>
    </main>
  );
};