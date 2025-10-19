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
import visaLogo from "./img/visaLogo.png";

export const AuthPageFinal = ({ onNavigate }) => {
  const decorativeImages = [
    {
      src: image2,
      alt: "Decorative element",
      className: "absolute top-0 left-0 w-[177px] h-52",
    },
    {
      src: image11,
      alt: "Decorative element",
      className: "absolute top-0 left-[285px] w-[108px] h-[73px]",
    },
    {
      src: image1,
      alt: "Decorative element",
      className: "absolute top-[91px] left-[161px] w-[121px] h-32",
    },
    {
      src: image4,
      alt: "Decorative element",
      className: "absolute top-[271px] left-0 w-[161px] h-[103px]",
    },
    {
      src: image3,
      alt: "Decorative element",
      className: "absolute top-[271px] left-[237px] w-[156px] h-[198px]",
    },
    {
      src: image6,
      alt: "Decorative element",
      className: "absolute top-[465px] left-0 w-[143px] h-[196px]",
    },
    {
      src: image8,
      alt: "Decorative element",
      className: "absolute top-[507px] left-[322px] w-[71px] h-[134px]",
    },
    {
      src: image7,
      alt: "Decorative element",
      className: "absolute top-[574px] left-[147px] w-[118px] h-[140px]",
    },
    {
      src: image5,
      alt: "Decorative element",
      className: "absolute top-[714px] left-5 w-[83px] h-[138px]",
    },
    {
      src: image10,
      alt: "Decorative element",
      className: "absolute top-[722px] left-[213px] w-[180px] h-[130px]",
    },
  ];



  return (
    <main className="bg-[#f3ebe9] w-full h-screen overflow-hidden relative">
      {decorativeImages.map((image, index) => (
        <img
          key={index}
          className={image.className}
          alt={image.alt}
          src={image.src}
          aria-hidden="true"
        />
      ))}

      <header className="absolute top-[267px] left-[41px] w-[321px] animate-slide-in">
        <img className="w-[321px] h-[59px]" alt="Wishful logo" src={vector} />
        <h1 className="mt-[30px] w-[333px] h-14 flex items-center justify-center [font-family:'League_Spartan-Regular',Helvetica] font-normal text-[#474747] text-[31.1px] text-center tracking-[0] leading-[normal] -ml-3">
          Turn chores to rewards!
        </h1>
      </header>

      <div className="absolute top-[450px] left-[calc(50.00%_-_104px)] w-52 z-10 animate-fade-in" style={{animationDelay: '0.3s'}}>
        <button 
          className="w-52 h-[53px] bg-[#1e1e1e] rounded-[25.37px] shadow-[3.89px_3.89px_9.72px_#00000040] cursor-pointer hover:bg-[#2e2e2e] transition-colors mb-4"
          onClick={() => onNavigate('signup')}
        >
          <span className="flex items-center justify-center w-full h-full [font-family:'League_Spartan-Regular',Helvetica] font-normal text-white text-[22px] text-center tracking-[0] leading-[normal] whitespace-nowrap">
            Create Account
          </span>
        </button>
        <button className="w-52 h-[53px] bg-[#1e1e1e] rounded-[25.37px] shadow-[3.89px_3.89px_9.72px_#00000040] cursor-pointer hover:bg-[#2e2e2e] transition-colors">
          <span className="flex items-center justify-center w-full h-full [font-family:'League_Spartan-Regular',Helvetica] font-normal text-white text-[22px] text-center tracking-[0] leading-[normal] whitespace-nowrap">
            Sign In
          </span>
        </button>
      </div>

      <footer className="absolute bottom-16 left-[105px] w-[185px] h-8 z-10 animate-fade-in" style={{animationDelay: '0.3s'}}>
        <div className="flex items-center">
          <p className="flex items-center justify-center mt-1 w-[124px] h-6 [font-family:'League_Spartan-Regular',Helvetica] font-normal text-black text-[18px] text-center tracking-[0] leading-[normal] whitespace-nowrap">
            Powered by
          </p>
          <img
            className="w-[57px] h-8 object-contain -ml-2"
            src={visaLogo}
            alt="Visa logo"
          />
        </div>
      </footer>
    </main>
  );
};