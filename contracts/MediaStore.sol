// SPDX-License-Identifier: MIT
pragma solidity >=0.8.2 <0.9.0;

contract MediaStore{

    struct Media{
        address owner;
        string cid;
        string name;
        uint timestamp;
        bool isDeleted;
    }

    Media[] public arts;

    event MediaCreated(
        uint index,
        address owner,
        string cid,
        string name,
        uint timestamp
    );

    function new_art(string memory cid, string memory name) external{
        arts.push(
            Media(
                msg.sender,
                cid,
                name,
                block.timestamp,
                false
            )
        );

        emit MediaCreated(
            arts.length - 1,
            msg.sender,
            cid,
            name,
            block.timestamp
        );
    }

    function delete_art(uint index) external {
        require(arts[index].owner == msg.sender, "Not owner");
        arts[index].isDeleted = true;
    }

    function get_arts() external view returns(Media[] memory){
        return arts;
    }
}