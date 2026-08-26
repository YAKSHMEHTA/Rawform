import React, { useRef, useEffect, useState } from "react";
import "../src/App.css";
import gsap from "gsap";

function Demo() {
  const sliderRef = useRef(null);
  const cRef = useRef(null);
  const sliderContainerRef = useRef(null);
  const [width, setWidth] = useState(window.innerWidth / 2);
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = [
    "/himage-1.webp",
    "/himage-2.webp",
    "/himage-3.webp",
    "/himage3_new_2.jpg",
    "/himage4.jpg",
    "/himage6.webp",
    "/himage51.webp",
  ];

  // Custom cursor — desktop only
  useEffect(() => {
    const area = sliderRef.current;
    const Cimg = cRef.current;

    const moveCursor = (e) => {
      Cimg.style.display = "block";
      Cimg.style.left = e.clientX + "px";
      Cimg.style.top = e.clientY + "px";
      const isLeft = e.clientX < width;
      Cimg.style.transform = `translate(-50%, -50%) scaleX(${isLeft ? -1 : 1})`;
    };

    const hideCursor = () => {
      Cimg.style.display = "none";
    };

    area.addEventListener("mousemove", moveCursor);
    area.addEventListener("mouseleave", hideCursor);

    return () => {
      area.removeEventListener("mousemove", moveCursor);
      area.removeEventListener("mouseleave", hideCursor);
    };
  }, [width]);

  // Resize handler
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth / 2);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // GSAP slide animation
  useEffect(() => {
    const slider = sliderContainerRef.current;
    if (slider && slider.children.length > 1) {
      const moveDistance =
        slider.children[1].offsetLeft - slider.children[0].offsetLeft;
      gsap.to(slider, {
        x: -currentIndex * moveDistance,
        duration: 0.8,
        ease: "power3.out",
      });
    }
  }, [currentIndex]);

  // Touch swipe — mobile only, vertical scroll untouched
  useEffect(() => {
    const area = sliderRef.current;
    let touchStartX = 0;
    let touchStartY = 0;

    const onTouchStart = (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const onTouchEnd = (e) => {
      const deltaX = touchStartX - e.changedTouches[0].clientX;
      const deltaY = Math.abs(touchStartY - e.changedTouches[0].clientY);

      // Ignore vertical swipes — let browser handle scroll
      if (Math.abs(deltaX) < 30 || deltaY > Math.abs(deltaX)) return;

      if (deltaX > 0) {
        setCurrentIndex((prev) => Math.min(prev + 1, images.length - 1));
      } else {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
      }
    };

    area.addEventListener("touchstart", onTouchStart, { passive: true });
    area.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      area.removeEventListener("touchstart", onTouchStart);
      area.removeEventListener("touchend", onTouchEnd);
    };
  }, [images.length]);

  // Desktop click navigation
  const handleAreaClick = (e) => {
    const isLeft = e.clientX < width;
    if (isLeft) {
      if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    } else {
      if (currentIndex < images.length - 1) setCurrentIndex(currentIndex + 1);
    }
  };

  return (
    <div className="relavive">
      <div className="democomp absolute top-0 w-full">
        <img
          ref={cRef}
          src="/arrow-right.svg"
          alt="cursor"
          style={{
            position: "fixed",
            top: "-50%",
            left: 0,
            width: "100px",
            height: "20px",
            opacity: "100%",
            display: "none",
            pointerEvents: "none",
            transform: "translate(-0%, -0%)",
            zIndex: 50,
          }}
        />
        <div
          ref={sliderRef}
          onClick={handleAreaClick}
          className="next h-[120vh]   max-sm:h-[100vh] flex slider overflow-x-hidden fixed overflow-y-visible left-0 w-full bg-white items-center justify-start text-white text-3xl cursor-none"
        >
          <div
            ref={sliderContainerRef}
            className="slider-2 absolute z-10 py-2 gap-75 w-max flex cursor-none pl-[10vw]"
          >
            {images.map((src, index) => (
                <img
                  key={index}
                  src={src}
                  alt={`slide-${index}`}
                  className="cursor-none demo-image"
                  style={{ flexShrink: 0 }}
                />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Demo;