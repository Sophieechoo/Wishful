import React from "react";
import arrow2 from "./img/Arrow-2.png";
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
import rectangle92 from "./img/Rectangle-92.png";
import vector from "./img/Vector.png";

export const SignUpPage = ({ onNavigate }) => {
  const accountOptions = [
    {
      id: "parent",
      emoji: "👩",
      label: "I'm a Parent",
      top: "447px",
      emojiTop: "462px",
      textTop: "469px",
    },
    {
      id: "kid",
      emoji: "👧",
      label: "I'm a Kid",
      top: "566px",
      emojiTop: "581px",
      textTop: "591px",
    },
  ];

  const handleAccountTypeSelect = (accountType) => {
    if (accountType === 'parent') {
      onNavigate('parent');
    } else {
      onNavigate('child');
    }
  };

  const handleBackToSignIn = () => {
    console.log("Navigate back to sign in");
  };

  return (
    <main className="bg-[#fcf5f3] w-full h-screen overflow-hidden relative">
      <img
        className="absolute top-[271px] left-[237px] w-[156px] h-[198px]"
        alt=""
        src={image3}
        aria-hidden="true"
      />

      <img
        className="absolute top-[91px] left-[161px] w-[121px] h-32"
        alt=""
        src={image1}
        aria-hidden="true"
      />

      <img
        className="absolute top-[714px] left-5 w-[83px] h-[138px]"
        alt=""
        src={image5}
        aria-hidden="true"
      />

      <img
        className="absolute top-0 left-[285px] w-[108px] h-[73px]"
        alt=""
        src={image11}
        aria-hidden="true"
      />

      <img
        className="absolute top-[722px] left-[213px] w-[180px] h-[130px]"
        alt=""
        src={image10}
        aria-hidden="true"
      />

      <img
        className="absolute top-[507px] left-[322px] w-[71px] h-[134px]"
        alt=""
        src={image8}
        aria-hidden="true"
      />

      <img
        className="absolute top-[574px] left-[147px] w-[118px] h-[140px]"
        alt=""
        src={image7}
        aria-hidden="true"
      />

      <img
        className="absolute top-[465px] left-0 w-[143px] h-[196px]"
        alt=""
        src={image6}
        aria-hidden="true"
      />

      <img
        className="absolute top-[292px] left-0 w-[161px] h-[103px]"
        alt=""
        src={image4}
        aria-hidden="true"
      />

      <img
        className="absolute top-0 left-0 w-[177px] h-52"
        alt=""
        src={image2}
        aria-hidden="true"
      />

      <img
        className="absolute top-[125px] left-[calc(50.00%_-_160px)] w-[321px] h-[59px] animate-slide-in-1s"
        alt="Wishful"
        src={vector}
      />

      <img
        className="absolute top-[245px] left-0 w-[393px] h-[607px] animate-fade-in-1s"
        alt=""
        src={rectangle92}
        aria-hidden="true"
        style={{animationDelay: '0.3s'}}
      />

      <h1 className="absolute top-[366px] left-[calc(50.00%_-_144px)] h-[22px] flex items-center justify-center font-league-spartan font-normal text-black text-2xl text-center tracking-[0] leading-[normal] whitespace-nowrap animate-fade-in-1s" style={{animationDelay: '0.3s'}}>
        Who's Creating this Account?
      </h1>

      {accountOptions.map((option) => (
        <button
          key={option.id}
          className="absolute left-[calc(50.00%_-_136px)] w-[274px] h-[67px] bg-white rounded-[26.09px] shadow-[6px_6px_15px_#00000040] cursor-pointer hover:shadow-[6px_6px_20px_#00000050] transition-shadow flex items-center justify-center gap-4 animate-fade-in-1s"
          style={{ top: option.top, animationDelay: '0.3s' }}
          onClick={() => handleAccountTypeSelect(option.id)}
          aria-label={option.label}
        >
          <span className="text-[37.8px]" aria-hidden="true">
            {option.emoji}
          </span>
          <span className="text-[#4b4b4b] text-[29px] font-normal font-league-spartan">
            {option.label}
          </span>
        </button>
      ))}

      <button
        className="absolute top-[784px] left-[calc(50.00%_-_58px)] w-[119px] h-3.5 cursor-pointer hover:opacity-80 transition-opacity animate-fade-in-1s"
        onClick={handleBackToSignIn}
        aria-label="Back to Sign In"
        style={{animationDelay: '0.3s'}}
      >
        <span className="absolute top-px left-[calc(50.00%_-_38px)] h-3.5 flex items-center justify-center font-league-spartan font-normal text-black text-[15.6px] tracking-[0] leading-[normal] underline whitespace-nowrap">
          Back to Sign In
        </span>

        <img
          className="absolute top-0.5 -left-px w-4 h-2.5"
          alt=""
          src={arrow2}
          aria-hidden="true"
        />
      </button>
    </main>
  );
};