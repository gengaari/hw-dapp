import { useState, useEffect } from 'react'
import web3 from './lib/web3'
import mediaStoreContract from './lib/contracts/mediaStoreContract'
import lighthouse from "@lighthouse-web3/sdk"

function Media(){

    const apiKey = '43aba52a.3b9033754eff4e77a80dcdf28db66684'
    const imageUrl = 'https://gateway.lighthouse.storage/ipfs/'

    const [account,setAccount] = useState('')
    const [file,setFile] = useState('')
    const [cid,setCid] = useState('')
    const [name,setName] = useState('')
    const [media,setMedia] = useState([])

    const connectWallet = async ()=>{
        if(!window.ethereum){
            alert("Install MetaMask")
            return
        }

        const accounts = await window.ethereum.request({
            method:"eth_requestAccounts"
        })
        setAccount(accounts[0])
    }

    const loadMedia = async ()=>{
        const result = await mediaStoreContract.methods.get_arts().call()
        setMedia(result)
    }

    useEffect(() => {
        loadMedia()

        mediaStoreContract.events.MediaCreated()
            .on("data", (event) => {
                console.log("New media:", event.returnValues)
                loadMedia()
            })
            .on("error", (error) => {
                console.error("Event error:", error)
            })

    }, [])

    const submitEvent = async (e)=>{
        e.preventDefault()

        if(!account){
            alert("Connect wallet first")
            return
        }

        const fileUpload = await lighthouse.upload([file], apiKey)
        const hash = fileUpload.data.Hash

        await mediaStoreContract.methods
            .new_art(hash,name)
            .send({from:account})

        loadMedia()
    }

    const deleteImage = async (index)=>{
        await mediaStoreContract.methods
            .delete_art(index)
            .send({from:account})

        loadMedia()
    }

    return(
        <>
            <button onClick={connectWallet}>
                Connect wallet
            </button>

            <h2>Account: {account}</h2>

            <form onSubmit={submitEvent}>
                <input 
                    type="file"
                    onChange={(e)=>setFile(e.target.files[0])}
                />
                <input
                    type="text"
                    placeholder="Image name"
                    onChange={(e)=>setName(e.target.value)}
                />
                <button type="submit">Upload</button>
            </form>

            <hr/>

            {media.map((item,index)=>(
                !item.isDeleted && (
                    <div key={index}
                        style={{
                            border:"1px solid white",
                            padding:"10px",
                            margin:"10px"
                        }}
                    >
                        <h3>{item.name}</h3>
                        <img
                            width="200"
                            src={`${imageUrl}${item.cid}`}
                        />
                        <br/>
                        {item.owner === account && (
                            <button
                                onClick={()=>deleteImage(index)}
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )
            ))}
        </>
    )
}

export default Media