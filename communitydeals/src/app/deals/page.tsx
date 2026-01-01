"use client";
import React, { CSSProperties, useEffect, useState } from "react";

import Fuse from "fuse.js";
import { usePathname } from "next/navigation";
import { paginate } from "@/utils/paginate";
import Header from "@/components/header";
import Pagination from "@/components/pagination";
import DealCard from "@/components/deal-card";
import { useParams } from "next/navigation";
import { PulseLoader } from "react-spinners";
const override: CSSProperties = {
	display: "block",
	margin: "20px auto",
	borderColor: "red",
};
function Deals() {
	const params = useParams();
	const subtype = params?.slug && decodeURIComponent(params.slug[1]);
	const pathname = usePathname();

	const [data, setData] = useState([]);
	const [deals, setDeals] = useState([]);
	const [paginate_deals, setpaginate_deals]:any[] = useState([]);
	const [count, setCount] = useState(1);
	const [currentPage, setCurrentPage] = useState(1);
	const [pageSize, setPageSize] = useState(15);
	const [searchText, setSearchText] = useState("");
	const [loding, setloding] = useState(true);
	const [error, seterror] = useState("");


	var dealtitle: any = "All Deals";

	if (pathname.includes("deals")) dealtitle = "All Deals";
	else if (pathname.includes("home")) dealtitle = "Today's Hottest Deals 🔥 ";
	else if (pathname.includes("categories")) dealtitle = subtype;

	useEffect(() => {
		const controller = new AbortController();
		const getData = async () => {
			let resData;
			try {
				setloding(true);
				seterror("");
				const signal = controller.signal;
				const res = await fetch(
					"https://api.sysavings.com/api/mergeJSON",
					{ signal }
				);
				// const res = await fetch('http://localhost:3001/mergeJSON')
				resData = await res.json();
			} catch (err) {
				seterror("failed to fetch data!");
			} finally {
				setloding(false);
			}
			
            setData(resData?.sort((a:any, b:any) => 
				(a.Company > b.Company) ? 1 : ((b.Company > a.Company) ? -1 : 0)
			).sort((a:any, b:any) => 
            new Date(b.createdAt).valueOf() - new Date(a.createdAt).valueOf()
        ));

		};
		getData();

		return () => {
			controller.abort();
		};
	}, []);

	useEffect(() => {
		const fuse = new Fuse(deals, {
			keys: ["Name"],
		});
		let filtered_Data = searchText
			? fuse.search(searchText.toLowerCase()).map((data) => data.item)
			: deals;
            
	    setpaginate_deals(paginate(filtered_Data, currentPage, pageSize))

		setCount(filtered_Data?.length);
        window.scrollTo(0, 0)


		
	}, [searchText, deals, currentPage, pageSize]);

    useEffect(()=>{
        if (data?.length) {
			let dealss = !(params?.slug && decodeURIComponent(params.slug[1]))
				? data
				: data?.filter(
						(d: any) =>
							d["Subtype"].toLowerCase() === (params?.slug && decodeURIComponent(params.slug[1])).toLowerCase()
				  );
                  if (pathname.includes("home")) {
                    dealss = data?.filter((data: any) => data["Off"] > 10);
                }
			setDeals(dealss);
		}
    },[data])


	const handlePageChange = (page: any) => {
		setCurrentPage(page);
	};

	const handleSearchChange = (event: any) => {
		setSearchText(event.target.value);
	};
	return (
		<div>
			<Header onSearch={handleSearchChange} search={true} />
			<section id="featured-deals" className="featured-deals">
				<div className="section-header">
					<h2 className="section-title font-bold">{dealtitle}</h2>
				</div>
				<PulseLoader
					color={"red"}
					loading={loding}
					cssOverride={override}
					size={10}
					aria-label="Loading Spinner"
					data-testid="loader"
				/>
				{error !== "" && (
					<div className="text-center w-full">
						failed to fetch data
					</div>
				)}
				{error === "" && !loding && paginate_deals.length === 0 ? (
					<div className="text-center w-full">
						There isn't any products
					</div>
				) : (
					<div className="grid sm:grid-cols-1  md:grid-cols-3 lg:grid-cols-4 ">
						{paginate_deals.map((deal: any, index: any) => (
							<DealCard
								id={deal.id}
								key={index}
								image={deal.Image}
								title={deal.Name}
								url={deal.Url}
								oprice={deal.Price1}
								cprice={deal.Price2}
								company={deal.Company}
								createdAt={deal.createdAt}
							/>
						))}
					</div>
				)}
				<div className="flex justify-center">
					<Pagination
						onPageChange={handlePageChange}
						totalCount={count}
						currentPage={currentPage}
						pageSize={pageSize}
					/>
				</div>
			</section>
		</div>
	);
}

export default Deals;
