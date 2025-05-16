/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import Tilt from "react-tilt";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { services } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";

const ServiceCard = ({ index, title, icon }) => (
  <Tilt className='xs:w-[250px] w-full'>
    <motion.div
      variants={fadeIn("right", "spring", index * 0.5, 0.75)}
      className='w-full green-pink-gradient p-[1px] rounded-[20px] shadow-card'
      options={{
        max: 45,
        scale: 1,
        speed: 450,
      }}
    >
      <div
        className='bg-tertiary rounded-[20px] py-5 px-12 min-h-[280px] flex justify-evenly items-center flex-col'
      >
        <img
          src={icon}
          alt='web-development'
          className='w-16 h-16 object-contain'
        />

        <h3 className='text-white text-[20px] font-bold text-center'>
          {title}
        </h3>
      </div>
    </motion.div>
  </Tilt>
);

const calculateExperience = () => {
  const startDate = new Date(2016, 7); // August 2016 (month is 0-indexed)
  const currentDate = new Date();
  const years = currentDate.getFullYear() - startDate.getFullYear();
  const months = currentDate.getMonth() - startDate.getMonth();
  const totalYears = months < 0 ? years - 1 : years;
  const totalMonths = months < 0 ? months + 12 : months;
  let result = `${totalYears} years`;
  if (totalMonths > 0) {
    result += ` and ${totalMonths} months`;
  }
  return result;
};

const About = () => {
  const experience = calculateExperience();

  return (
    <>
      <motion.div variants={textVariant()}>
        <p className={styles.sectionSubText}>Introduction</p>
        <h2 className={styles.sectionHeadText}>Overview.</h2>
      </motion.div>

      <motion.p
        variants={fadeIn("", "", 0.1, 1)}
        className='mt-4 text-secondary text-[17px] max-w-3xl leading-[30px]'
      >
        Software engineer with {experience} of experience in software design and development. I specialize in designing and building scalable, high-performance applications. My expertise lies in developing robust web & mobile solutions using React, React Native, Node.js, Express, and MongoDB. I have a strong foundation in data structures, algorithms, and functional programming, enabling me to create efficient, cross-platform software solutions.
      </motion.p>

      <div className='mt-20 flex flex-wrap gap-10'>
        {services.map((service, index) => (
          <ServiceCard key={service.title} index={index} {...service} />
        ))}
      </div>
    </>
  );
};

export default SectionWrapper(About, "about");
