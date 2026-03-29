// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ComplaintRegistry {
    enum Status { Pending, Investigating, Resolved, Rejected }

    struct Complaint {
        uint256 id;
        address reporter;
        string encryptedDataHash; // IPFS CID or similar
        Status status;
        string category; // e.g., "Financial", "Harassment"
        uint256 timestamp;
        string remarks;
    }

    mapping(uint256 => Complaint) public complaints;
    uint256 public nextId;
    address public admin;

    event ComplaintFiled(uint256 indexed id, address indexed reporter, string category);
    event StatusUpdated(uint256 indexed id, Status newStatus, string remarks);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    function fileComplaint(string memory _encryptedDataHash, string memory _category) external {
        complaints[nextId] = Complaint({
            id: nextId,
            reporter: msg.sender,
            encryptedDataHash: _encryptedDataHash,
            status: Status.Pending,
            category: _category,
            timestamp: block.timestamp,
            remarks: ""
        });

        emit ComplaintFiled(nextId, msg.sender, _category);
        nextId++;
    }

    function updateStatus(uint256 _id, Status _status, string memory _remarks) external onlyAdmin {
        require(_id < nextId, "Complaint does not exist");
        complaints[_id].status = _status;
        complaints[_id].remarks = _remarks;
        emit StatusUpdated(_id, _status, _remarks);
    }

    function getComplaint(uint256 _id) external view returns (Complaint memory) {
        require(_id < nextId, "Complaint does not exist");
        return complaints[_id];
    }
}
