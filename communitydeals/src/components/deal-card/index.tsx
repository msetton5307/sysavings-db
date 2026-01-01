/* DealCard.js */
'use client';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import './style.css';

function DealCard({ id, image, title, url, cprice, oprice, company, createdAt }: any) {
    const router = useRouter();
    const handleClick = () => {
        router.push(`/deals/${id}`);
    };

    const [width, setWidth] = useState(true);

    useEffect(() => {
        setWidth(window.innerWidth < 768);
    }, []);

    return (
        <div className="deal-card" style={{flexDirection: width?'row':'column'}}  onClick={width ? handleClick : () => {}}>
            <img className="deal-image"src={image} alt={title} style={{width:width?'30%':'', height:width?'unset':'200px', maxHeight:width?'100px':'unset'}} />
            <div className="deal-content" style={{marginLeft:width?"3px":'0px', width: width?'70%':'unset'}}>
                <h3 className="deal-title font-bold">{title}</h3>
                <div className="flex justify-center mt-[10px]" style={{ height: '30px' }}>
                    {width && (
                        <a href={url} style={{width:'80px'}} target="_blank" rel="noreferrer">
                            <img className="w-[80px] mt-[-5px]" alt={id} src={`/assets/${company}.svg`} />
                        </a>
                    )}
                    <p className="text-green-600 font-bold" style={{ fontSize: width?'14px':'20px', marginRight: width?'10px':'20px' }}>
                        {oprice}
                    </p>
                    <p className="line-through text-red-600 font-bold" style={{ fontSize: width?'14px':'20px' }}>
                        {cprice}
                    </p>
                </div>
                {!width && (
                    <div className="flex justify-center">
                        <div>
                            <div onClick={() => handleClick()} className="btn hover:cursor-pointer">
                                View details
                            </div>
                            <a href={url} target="_blank" rel="noreferrer">
                                <img className="w-[100px]" alt={id} src={`/assets/${company}.svg`} />
                            </a>
                        </div>
                    </div>
                )}
            <p style={{ fontSize: '10px', marginTop: width?'20px':'0px', marginLeft:width?'-40%':'0px' }}>Price As Of: {createdAt}</p>
            </div>
        </div>
    );
}

export default DealCard;
