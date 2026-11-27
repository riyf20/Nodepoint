import React, { useEffect, useState } from 'react'
import GradientText from './reactbits/GradientText'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from './ui/carousel'
import { ChevronLeftIcon } from './ui/animatedIcons/chevron-left-icon'
import { ChevronRightIcon } from './ui/animatedIcons/chevron-right-icon'
import Autoplay from 'embla-carousel-autoplay'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { getLivePicture } from '@/services/appwriteServices'
import { Button } from './ui/button'
import { images } from '@/constants/images'


function FeaturedPosts({user, posts}:FeaturedPosts) {

    const plugin = React.useRef(
        Autoplay({ delay: 6000, stopOnInteraction: true }),
    );

    // Carousel controls
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);
    const [count, setCount] = useState(0);


    useEffect(() => {
        if (!api) {
            return;
        }
        setCount(api.scrollSnapList().length);
        setCurrent(api.selectedScrollSnap() + 1);
        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1);
            setProgress(0)
        });
    }, [api, posts]);

    const navigate = useNavigate()


    const transferPost = (postId: string) => {
        if (postId) {
            navigate(`/post/${postId}`);
        }
    };

    const [showStats, setShowStats] = useState(false)

    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (!api) return

        const autoplay = plugin.current
        if (!autoplay) return

        const interval = setInterval(() => {

            const timeRemaining = autoplay.timeUntilNext()
                const delay = autoplay.options.delay ?? 1 as any

                if (timeRemaining !== null) {
                    setProgress(1 - timeRemaining / delay)
            }
        }, 50)

        return () => clearInterval(interval)
    }, [api])


  return (
    <>
    
        <GradientText
            colors={['#FACC15', "#F59E0B", "#FFF176", "#FFD700"]}
            className='px-2'
        >
            <p className='text-2xl font-bold'>{user.Name}'s Featured Posts</p>
        </GradientText>
        <div 
            className='border transition-all duration-250 transform hover:border-[#FFD700]/40 border-[#FFD700]/20 rounded-2xl p-4 bg-[#171718] flex flex-col gap-4 justify-center items-center shadow-[0_0_6px_rgba(255,215,0,0.15)]'
        >
            <Carousel className='flex w-[98%] h-full rounded-2xl overflow-hidden'
                plugins={[plugin.current]}
                onMouseEnter={plugin.current.stop}
                onMouseLeave={ () => {
                    plugin.current.reset() 
                    plugin.current.play()
                }}
                setApi={setApi}
            >
            <CarouselContent >
                {posts?.map((item) => (
                    <CarouselItem key={item.$id} onMouseEnter={() => {setShowStats(true)}} onMouseLeave={() => {setShowStats(false)}}>
                        <AnimatePresence>
                            <div
                                key={item.$id}
                                className="h-75 w-full bg-cover bg-center flex items-end"
                                style={{
                                    backgroundImage: item.Pictures?.[0]
                                    ? `url(${getLivePicture(item.Pictures[0])})`
                                    : `url(${images.nodepoint})`
                                }}
                                >
                                <div className="w-full bg-linear-to-t from-black/90 via-black/60 to-transparent p-6 ">
                                    <motion.div
                                        initial={{ y: 0 }}
                                        animate={{ y: -2 }}
                                        exit={{y: 0}}
                                        transition={{
                                            delay: 100,
                                            y: {
                                                type: "spring",
                                                stiffness: 0,
                                                damping: 50,
                                                // mass: 1
                                            },
                                        }}
                                    >

                                        <h1 className="text-2xl font-bold text-white">
                                            {item.Title}
                                        </h1>
                                        <p className="text-sm text-gray-300 mt-1 line-clamp-2">
                                        {item.Body?.slice(0, 140)}...
                                        </p>
                                    </motion.div>

                                    <AnimatePresence>
                                        {showStats &&
                                            <motion.div 
                                                initial={{ opacity: 0, y: 1 }}
                                                animate={{ opacity: 1, y: 0}}
                                                transition={{
                                                    duration: 510,
                                                    type: "spring",
                                                    stiffness: 20,
                                                    damping: 20,
                                                }}                                                            
                                                className="flex items-center gap-4 mt-3 text-xs text-gray-400"
                                            >
                                                <span>{item.Views} views</span>
                                                <span>{item.Likes ?? 0} likes</span>
                                                <span>{item.Saves ?? 0} saves</span>
                                            </motion.div>
                                        }
                                    </AnimatePresence>

                                    <Button className="mt-4" onClick={() => {transferPost(item.$id)}} >
                                        View Post
                                    </Button>
                                </div>
                            </div>
                        </AnimatePresence>

                    </CarouselItem>

                ))}
                {/* <CarouselItem>nothing...</CarouselItem> */}
            </CarouselContent>
            {/* <CarouselPrevious className='text-black' />
            <CarouselNext className='text-black' /> */}
            </Carousel>
            

            {count > 1 &&

                <div className='flex flex-col gap-3 w-[50%]'>

                    <div className='flex flex-row items-center justify-center gap-4 px-8'>
                        {Array.from({ length: count }).map((_, index) => (
                            <div
                                className={` rounded-full overflow-hidden bg-[#222c36] transition-all transform duration-150 ${index + 1 === current ? 'scale-110 -translate-y-0.5 shadow-[0_0_10px_#27B1FC] h-2' : 'scale-100 h-1'} `}
                                style={{width: `${100 / count}%`}}
                            >
                                <div 
                                    className='bg-[#27B1FC] h-full transition-all duration-75 rounded-r-2xl ' 
                                    style={{
                                        width: index + 1 < current 
                                            ? '100%'
                                            : index + 1 === current
                                                ? `${progress * 100}%`
                                                : '0%'
                                    }} 
                                />
                            </div>
                        ))}
                    </div>
                    

                    <div className="flex items-center justify-center gap-3">

                        <div onClick={() => api?.scrollPrev()} className=" border flex items-center justify-center p-1 rounded-full border-[#27B1FC]/20 bg-black/20 shadow-2xl cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03];">
                            <ChevronLeftIcon className='text-[#27B1FC]/60' />
                        </div>
                        
                        <div className=" flex flex-row gap-3 border border-[#27B1FC]/20 p-3 rounded-2xl bg-black/20 shadow-xl">
                            <p className="text-xs font-thin "> Post {current} of {count} </p>
                        </div>
                        
                        <div onClick={() => api?.scrollNext()} className="border flex items-center justify-center p-1 rounded-full border-[#27B1FC]/20 bg-black/20 shadow-2xl cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03];">
                            <ChevronRightIcon className='text-[#27B1FC]/60' />
                        </div>

                    </div>
                
                </div>
            }

        </div>

    </>
  )
}

export default FeaturedPosts