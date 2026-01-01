import Header from "@/components/header";
import type { Metadata, ResolvingMetadata } from "next";

export async function generateMetadata({
	params,
}: {
	params: any;
}): Promise<Metadata> {
	const res = await fetch(
		"https://api.sysavings.com/api/mergeJSON"
	);
	let data = await res.json();
	let _data = data.filter((data: any) => data.id === params.id)[0];

	return {
		title: _data?.Name,
		description: _data?.Name,
		openGraph: {
			title: _data?.Name,
			description: _data?.Name,
			url: _data?.Image,
			siteName: "SySaving",
			images: [_data?.Image],
		},
	};
}

export const dynamic = 'force-dynamic'
// export const revalidate = //no of sec here

async function Details(props: { params: any; searchParams: any; }) {
    const { params } = props;
    
    
	const res = await fetch(
		"https://api.sysavings.com/api/mergeJSON"
	);
	let data = await res.json();
    
	// let data = params?.data
    // console.log(data[2],data[3]);
    // console.log(data.filter((data: any) => data.id === params.id));

	let _data = data?.filter((data: any) => data.id === params.id)[0];
    console.log(_data);
    

	return (
		<div>
			{/* {_data && <Helmet>
					<title>{_data.Name}</title>
					<meta property="og:image" content={_data.Image} />
					<meta property="og:url" content={_data.Image} />
					<meta property="og:image:width" content="200" />
					<meta property="og:image:height" content="200" />
					<meta property="og:description" content={_data.Name} />
					<meta
						property="og:site_name"
						content="SySavings"
					/>
					<meta property="og:locale" content="en_US" />
					<meta
						name="description"
						content={_data.Name}
					/>
				</Helmet>} */}
			<Header search={false} />
			<div className="p-[20px]">
				<div className="border border-neutral-400 rounded-xl bg-white w-full p-[25px]">
					<div className="grid lg:grid-cols-5 gap-[5vw]">
						<div className="border border-neutral-300 col-span-2 p-[10px] w-full flex items-center justify-center">
							<img
								// className="h-full"
								style={{ width: "90%" }}
								src={_data?.Image}
								alt={_data?.Image}
							/>
						</div>
						<div className="flex lg:justify-center justify-between lg:col-span-3 grid grid-rows-2 lg:ml-[10px]">
							<div className="flex items-center justify-center my-[20px] pb-[3px] border-b-[1px] border-neutral-300">
								<p className="text-[20px] detail-title">
									{_data?.Name}
								</p>
							</div>
							<div className="flex items-center text-center">
								<div>
									Want To Never Miss Another Deal? Join Our&nbsp;
									<a
										className="text-sky-600 underline font-bold"
										rel="noreferrer"
										href="https://chat.whatsapp.com/DdQi59DBnA20BfdEsaKgTT"
										target="_blank"
									>
										WhatsApp Chat
									</a>
									&nbsp;and&nbsp;
									<a href="https://www.instagram.com/syalerts_savings" target="_blank"
										className="text-sky-600 underline font-bold"
										rel="noreferrer"
									>
										{" "}
										Follow Us On Instagram{" "}
									</a>
								</div>
							</div>
							<div className="flex justify-center items-center">
								<a
									href={_data?.Url}
									target="_blank"
									rel="noreferrer"
								>
									<img
										className="w-[150px] h-[50px]"
										alt={params.id}
										src={`/assets/${_data?.Company}.svg`}
									/>
								</a>
							</div>
							<div
								className="flex justify-center text-[14px] sm:text-[20px] mt-[10px]"
								style={{ height: "30px" }}
							>
								<p
									className="text-green-600 font-bold"
									style={{ marginRight: "20px" }}
								>
									{_data?.Price1}
								</p>
								<p className="line-through text-red-600 font-bold">
									{_data?.Price2}
								</p>
							</div>
							<div className="flex justify-center items-center">
								<a
									className="btn"
									href={_data?.Url}
									target="_blank"
									rel="noreferrer"
								>
									See Deal
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div className="lg:absolute lg:bottom-0 w-full"></div>
		</div>
	);
}

export default Details;
