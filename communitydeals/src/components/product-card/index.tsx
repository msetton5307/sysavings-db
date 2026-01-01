import Link from "next/link";

function ProductCard({product, Mtype}:{product:any[], Mtype:string}) {


    const Murl = Mtype;
    const subtype = product[0];

    return (
        <Link href={`/categories/${Murl}/${subtype}`} className="hover:bg-neutral-200 hover:cursor-pointer bg-white border rounded-lg border-neutral-400 p-[10px] grid grid-rows-5">
            <div className="flex items-center row-span-4">
                <img className="mb-[5px]" src={product[1]} alt={product[1]}/>
            </div>
            <div className="flex justify-center items-end">
                <p className="text-center">
                    {product[0]}
                </p>
            </div>
        </Link>
    );

}

export default ProductCard;