import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getLivePicture, getUserTable, searchPosts } from './services/appwriteServices'
import { images } from './constants/images'
import { format } from 'date-fns'
import SpotlightCard from './components/reactbits/SpotlightCard'
import { FlameIcon } from './components/ui/animatedIcons/flame-icon'
import HomeCard from './components/HomeCard'
import GradientText from './components/reactbits/GradientText'
import FeaturedPosts from './components/FeaturedPosts'

function Profile() {

    const {id} = useParams()

    const [user, setUser] = useState<User | null>(null)

    const fetchUser = async () => {

        if (!id) return

        try {
            const response = await getUserTable(id)

            setUser(response as unknown as User)
        } catch (error:any) {
            console.log("Error [Profile.tsx]: Error fetching user");
            console.log(error.message);
        }
    }

    // Will grab specific users details 
    useEffect(() => {
        fetchUser()
    }, [id])

    const [livePicture, setLivePicture] = useState('')

    const getUserProfilePicture = async () => {
        const link = getLivePicture(user!.ProfilePicId)
        setLivePicture(link)
    }

    // Will grab users profile picture if there is any
    useEffect(() => {
      if(user && user.ProfilePic) {
        getUserProfilePicture()
      }
    }, [user?.ProfilePic])
    
    // Grabs trending users list 
    const trendingUsers = JSON.parse(localStorage.getItem("trendingUsers") || '')
    const [trendingIndex, setTrendingIndex]= useState(-1)

    // If user is trending then stats will be shown below
    // TO DO: if user is not a trending user then i can calulate this when reading the posts below
    const [isTrending, setIsTrending] = useState(false);
    const [trendingPostsCount, setTrendingPostsCount] = useState(0)
    const [trendingViewsCount, setTrendingViewsCount] = useState(0)
    const [trendingLikesCount, setTrendingLikesCount] = useState(0)

    useEffect(() => {
      if(trendingUsers) {
        let current = trendingUsers.find((item:TrendingUsers, index: number) => {
            if(item.user === id) {
                setTrendingIndex(index)
                return item;
            }
        }) as TrendingUsers

        if(current) {
            setIsTrending(true)
            setTrendingPostsCount(current.posts)
            setTrendingViewsCount(current.views)
            setTrendingLikesCount(current.likes)
        }
       
      }
    }, [trendingUsers])

    const [allPosts, setAllPosts] = useState<Post[] | null>(null)
    const [featuredPosts, setFeaturedPosts] = useState<Post[] | null>(null)

    // Will get all posts and parse out user selected feature posts
    const geUsersPosts = async () => {

        if(!id) return

        try {
            const response = await searchPosts(id)

            const filtered = response.documents.map((item) => {
                return item as unknown as Post
            }) as Post[]

            setAllPosts(filtered)

        } catch (error:any) {
            console.log("Error [Profile.tsx]: Error fetching user's posts");
            console.log(error.message);
        }
    }

    useEffect(() => {
      if(user) {
        geUsersPosts()
      }
    }, [user])

    // User's top posts
    const [mostLiked, setMostLiked] = useState<Post | null>(null)
    const [mostViewed, setMostViewed] = useState<Post | null>(null)
    const [mostCommented, setMostCommented] = useState<Post | null>(null)


    // Will calculate users post
    useEffect(() => {

        if(!allPosts) return

        let topliked = 0
        let topviews = 0
        let topcommented = 0

        const featured: Post[] = []
        allPosts.map((item) => {
            if(item.Likes > topliked) {
                topliked = item.Likes
                setMostLiked(item)
            }
            if(item.Views > topviews) {
                topviews = item.Views
                setMostViewed(item)
            }
            if(item.Comments.length > topcommented) {
                topcommented = item.Comments.length
                setMostCommented(item)
            }
            if(item.Featured) {
                featured.push(item)
            }
        })

        setFeaturedPosts(featured)
      
    }, [allPosts])
    
  return (
    <div className='flex flex-row px-8 py-6 gap-8 pb-20'>

        {user &&
            <>
                <div 
                    className='flex-2/8 sticky top-6 h-fit border border-[#27B1FC]/30 rounded-2xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_0_12px_#27B1FC] '
                >
                <SpotlightCard
                    className="custom-spotlight-card bg-[#171718] border-0  shadow-2xl rounded-2xl flex flex-col items-center p-4"
                    spotlightColor="rgba(39, 177, 252, 0.16)"
                  >

                    <img
                        src={livePicture.trim() ? livePicture : images.profile}
                        alt={`Profile pic`}
                        className='w-36 h-36 object-cover rounded-full'
                    />
                    

                    <div className='flex flex-col items-center'>
                        {isTrending &&
                            <span className="mt-3 px-3 py-1 text-sm rounded-full bg-orange-500/20 text-orange-400 flex items-center gap-1 flex-row justify-center shadow-[0_0_5px_rgba(249,115,22,0.3)]">
                                <FlameIcon size={14} /> Trending
                            </span>
                        }

                        <div className='flex flex-row items-end mt-2 gap-2'>
                            <h2 className="text-xl font-bold">{user.Name}</h2>
                            <p className="text-gray-400 text-sm">@{user.$id}</p>
                        </div>
                            

                        <p className="text-sm text-gray-300 mt-3 font-light ">{user.Bio}</p>

                        <p className='text-sm text-gray-300 mt-3 self-start'>Joined: {format(new Date(user.$createdAt), "MMM yyyy")}</p>
                    </div>

                    <div className='h-0.5 w-full bg-[#27B1FC]/20 m-3 rounded-2xl' />

                    {isTrending &&
                        <div className="text-sm text-gray-400">
                            <p>Ranked #{trendingIndex + 1} this week</p>
                        </div>
                    }

                    <div className="flex flex-wrap gap-4 mt-2 h-fit items-center justify-center">
                        <span className="px-3 py-1 text-sm rounded-full bg-[#27B1FC]/10 text-[#27B1FC] font-normal">
                            {trendingViewsCount} Views
                        </span>

                        <span className="px-4 py-2 text-md rounded-full bg-[#27B1FC]/10 text-[#27B1FC] font-semibold">
                            {trendingPostsCount} Posts
                        </span>

                        <span className="px-3 py-1 text-sm rounded-full bg-[#27B1FC]/10 text-[#27B1FC] font-normal">
                            {trendingLikesCount} Likes
                        </span>
                    </div>

                  </SpotlightCard>


                </div>

                <div className='flex-6/8 flex flex-col gap-4'>
     
                    {featuredPosts && featuredPosts?.length > 0 &&
                        <>
                            
                            <FeaturedPosts user={user} posts={featuredPosts} />
                       

                            <div className='h-0.5 w-full bg-[#27B1FC]/20 m-3 rounded-2xl' />
                        </>
                    }

                    {(mostLiked || mostViewed || mostCommented) &&

                        <>
                            <GradientText
                                colors={["#E2E8F0", "#FF758F", "#A78BFA"]}
                                className='px-2'
                            >
                                <p className='text-2xl font-bold'>Best of {user.Name}</p>
                            </GradientText>
                            <div className="border transition-all duration-250 transform hover:border-white/40 border-white/20 rounded-2xl shadow-2xl p-4 bg-[#171718] flex gap-4 flex-wrap">

                                {mostViewed &&
                                    <div className="flex-1 flex flex-col items-center min-w-62.5 ">
                                        
                                        <GradientText
                                            className="flex w-full text-sm font-semibold py-1 mb-4 shadow-[0_0_6px_#C8C8C8]"
                                            colors={["#C8C8C8", "#CAD5E2", "#E2E8F0"]}
                                            animationSpeed={4}
                                            showBorder
                                            >
                                            Most Viewed | {mostViewed?.Views} Views
                                        </GradientText>
                                        {mostViewed && <HomeCard post={mostViewed} delay={0.1} key={mostViewed.$id} best={1} />}

                                    </div>
                                }

                                {mostLiked &&
                                    <div className="flex-1 flex flex-col items-center min-w-62.5 ">

                                        <GradientText
                                            className="flex w-full text-sm font-semibold py-1 mb-4 shadow-[0_0_6px_#FF4D6D]"
                                            colors={["#FF4D6D", "#FF758F", "#FFB3C1"]}
                                            animationSpeed={4}
                                            showBorder
                                            >
                                            Most Liked | {mostLiked?.Likes} Likes
                                        </GradientText>
                                        {mostLiked && <HomeCard post={mostLiked} delay={0.2} key={mostLiked.$id} best={2} />}

                                    </div>
                                }

                                {mostCommented &&
                                    <div className="flex-1 flex flex-col items-center min-w-62.5 ">

                                        <GradientText
                                            className="flex w-full text-sm font-semibold py-1 mb-4 shadow-[0_0_6px_#5227ff]"
                                            animationSpeed={4}
                                            showBorder
                                            >
                                            Most Commented | {mostCommented?.Comments.length} Comments
                                        </GradientText>
                                        {mostCommented && <HomeCard post={mostCommented} delay={0.3} key={mostCommented.$id} best={3} />}

                                    </div>
                                }

                            </div>

                            <div className='h-0.5 w-full bg-[#27B1FC]/20 m-3 rounded-2xl' />
                        </>
                    }

                    <GradientText
                        colors={['#27B1FC', '#222c36', '#8B5CF6']}
                    >
                        <p className='text-2xl font-bold'>All posts by {user.Name}</p>
                    </GradientText>
                    <div 
                        className='border transition-all duration-250 transform hover:border-[#27B1FC]/40 border-[#27B1FC]/20 rounded-2xl shadow-2xl p-4 bg-[#171718] flex gap-4 flex-wrap'
                    >
                        { allPosts &&
                            allPosts?.map((item, index) => (
                                <HomeCard post={item} delay={index * 0.1} key={item.$id} />
                            ))
                        }
                    </div>

                </div>
            </>
        }
    </div>
  )
}

export default Profile