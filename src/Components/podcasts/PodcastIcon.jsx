import wave from "../../assets/icons/podcasts/wave.svg";
import play from "../../assets/icons/podcasts/play.svg";
import video from "../../assets/icons/podcasts/video.svg";
import audio from "../../assets/icons/podcasts/audio.svg";
import arrow from "../../assets/icons/podcasts/arrow.svg";
import comment from "../../assets/icons/podcasts/comment.svg";
import close from "../../assets/icons/podcasts/close.svg";
import like from "../../assets/icons/details/blackLike.svg";
import dislike from "../../assets/icons/details/blackDislike.svg";

const icons = { wave, play, video, audio, arrow, comment, close, like, dislike };

export default function PodcastIcon({ name, className = "size-5" }) {
  return <img src={icons[name]} alt="" aria-hidden="true" className={"shrink-0 " + className} />;
}
