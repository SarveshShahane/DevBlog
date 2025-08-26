import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

const Slider = ({ content }) => {
  if (!content) return null;
  const slides = [];

  if (content.images && Array.isArray(content.images)) {
    content.images.forEach((img, idx) => {
      slides.push(
        <SwiperSlide key={`img-${idx}`}>
          <img src={img} alt={`slide-${idx}`} className="w-full h-64 object-cover rounded" />
        </SwiperSlide>
      );
    });
  }

  if (content.video) {
    slides.push(
      <SwiperSlide key="video">
        <video controls className="w-full h-64 rounded">
          <source src={content.video} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </SwiperSlide>
    );
  }

  if (slides.length === 0) return <div>No media to display</div>;

  return (
    <Swiper spaceBetween={30} slidesPerView={1}>
      {slides}
    </Swiper>
  );
};

export default Slider;