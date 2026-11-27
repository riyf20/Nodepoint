import { useEffect, useState } from "react";
import { getLivePicture, getUserTable } from "../services/appwriteServices";
import { images } from "../constants/images";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import CoverPhoto from "./CoverPhoto";
import { HeartIcon } from "./ui/animatedIcons/heart-icon";
import { MessageCircleIcon } from "./ui/animatedIcons/message-circle-icon";


// Card view of posts used in the homepage
function HomeCard({ post, delay, best }: HomeCardProps) {

  // Posts image states
  const hasImages = (post.Pictures.length > 0);

  const [coverImage, setCoverImage] = useState("");

  // Will grab image ids if there are any
  useEffect(() => {
    if (hasImages) {
      const id = getLivePicture(post.Pictures[0]);
      setCoverImage(id);
    }
  }, [hasImages]);

  // Post's author profile picture
  const [profilePic, setProfilePic] = useState(false);
  const [profilePicLink, setProfilePicLink] = useState("");

  // Grabs the authors data
  useEffect(() => {
    const fetchUser = async () => {
      const user = await getUserTable(post.Userid);
      if (user.ProfilePic) {
        let link = getLivePicture(user.ProfilePicId);
        setProfilePicLink(link);
        setProfilePic(true);
      } else {
        setProfilePic(false);
        setProfilePicLink("");
      }
    };

    fetchUser();
  }, [post]);

  let navigate = useNavigate();

  // Will transfer to specific post
  const transferPost = () => {
    navigate(`/post/${post.$id}`, {
      state: { post },
    });
  };

  const bestColor = 
    best === 1 ? 'border-[#C8C8C8]/30 hover:shadow-[0_0_8px_#C8C8C8]' 
    : best === 2 ? 'border-[#FF4D6D]/30 hover:shadow-[0_0_8px_#FF4D6D]' 
    : best === 3 ? 'border-[#5227ff]/30 hover:shadow-[0_0_8px_#5227ff]' 
    : 'border-[#27B1FC]/30 hover:shadow-[0_0_15px_#27B1FC]' 

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 20,
        delay,
      }}
      onClick={transferPost}
      className={`flex w-60 flex-col cursor-pointer bg-[#1E1E20] transition-all duration-300 transform hover:-translate-y-0.5 hover:scale-[1.03] shadow-xl rounded-2xl border-0 ${bestColor} overflow-hidden`}
    >
      {hasImages ? (
        <img
          src={coverImage.length > 0 ? coverImage : images.profile}
          alt={`cover_pic`}
          className="w-full h-48 rounded-xl object-cover"
        />
      ) : (
        <div className="relative h-48 bg-[#27B1FC]/10 rounded-xl overflow-hidden">
          
          <CoverPhoto textScale="scale-75" />
        </div>
      )}

      <p className="mt-2 mb-2 line-clamp-2 m-2">{post.Title}</p>

      <div className="">

        <div className="flex flex-row mx-2 gap-1.5">
          <img
            src={profilePic ? profilePicLink : images.profile}
            alt={`cover_pic`}
            className="w-7 h-7 rounded-full object-cover"
          />

          <p className="font-extrabold">@{post.Userid}</p>
        </div>

        <div className="flex flex-row mx-2 mt-1 pb-2">

          <p className="text-muted-foreground ml-1">
            {format(new Date(post.$createdAt), "MMM d")}
          </p>
          
          <p className="flex flex-row gap-1 ml-auto border px-3 rounded-2xl border-muted-foreground"> 
            <HeartIcon size={16} className="text-red-500 "/>
            {post.Likes} 
          </p>
          
          <p className="flex flex-row gap-1 mx-auto border px-3 rounded-2xl border-muted-foreground">
            <MessageCircleIcon size={16} className="text-[#27B1FC] "/>
            {post.Comments.length}
          </p>
        </div>
       
      </div>
    </motion.div>
  );
}

export default HomeCard;
