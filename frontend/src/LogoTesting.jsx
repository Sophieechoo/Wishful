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

export const LogoTesting = () => {
  const decorativeImages = [
    {
      id: 1,
      src: image3,
      alt: "Decorative pink shape",
      className: "absolute top-[271px] left-[303px] w-[90px] h-[198px]",
    },
    {
      id: 2,
      src: image1,
      alt: "Decorative orange shape",
      className: "absolute top-[70px] left-[156px] w-[147px] h-[147px]",
    },
    {
      id: 3,
      src: image11,
      alt: "Decorative pink shape",
      className: "absolute top-0 left-[318px] w-[75px] h-[110px]",
    },
    {
      id: 4,
      src: image10,
      alt: "Decorative orange shape",
      className: "absolute top-[781px] left-[219px] w-[94px] h-[71px]",
    },
    {
      id: 5,
      src: image8,
      alt: "Decorative yellow shape",
      className: "absolute top-[533px] left-[323px] w-[70px] h-[119px]",
    },
    {
      id: 6,
      src: image7,
      alt: "Decorative red shape",
      className: "absolute top-[591px] left-[125px] w-[131px] h-[143px]",
    },
    {
      id: 7,
      src: image4,
      alt: "Decorative green shape",
      className: "absolute top-[481px] left-0 w-32 h-[186px]",
    },
    {
      id: 8,
      src: image2,
      alt: "Decorative blue shape",
      className: "absolute top-[73px] left-0 w-[66px] h-[182px]",
    },
    {
      id: 9,
      src: image6,
      alt: "Decorative pink shape",
      className: "absolute top-[318px] left-0 w-[105px] h-[164px]",
    },
    {
      id: 10,
      src: image5,
      alt: "Decorative yellow shape",
      className: "absolute top-[791px] left-0 w-[94px] h-[61px]",
    },
  ];

  return (
    <main className="bg-[#f3ebe9] w-full min-w-[393px] min-h-[852px] relative">
      {decorativeImages.map((image) => (
        <img
          key={image.id}
          className={image.className}
          alt={image.alt}
          src={image.src}
          aria-hidden="true"
        />
      ))}

      <h1 className="absolute top-[412px] left-[calc(50.00%_-_166px)] w-[333px] h-14 flex items-center justify-center [font-family:'League_Spartan-Regular',Helvetica] font-normal text-[#474747] text-[24px] text-center tracking-[0] leading-[normal]">
        Turn chores to rewards!
      </h1>

      <img
        className="absolute top-[calc(50.00%_-_103px)] left-[calc(50.00%_-_160px)] w-[321px] h-[59px]"
        alt="Wishful logo"
        src={vector}
      />
    </main>
  );
};